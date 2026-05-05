import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { claudeClient } from "./client";
import { CLAUDE_MAX_TOKENS, CLAUDE_MODEL, MAX_TEXT_CHARS } from "@/lib/constants";
import { SYSTEM_PROMPT } from "@/lib/prompts/system";
import { buildRubricBlock, buildUserPrompt } from "@/lib/prompts/rubric-prompt";
import { EvaluationResultSchema, type EvaluationResult } from "@/lib/schemas/evaluation";
import type { Rubric } from "@/lib/schemas/rubric";

export class ClaudeEvaluationError extends Error {
  public readonly code:
    | "RATE_LIMIT"
    | "TIMEOUT"
    | "INVALID_RESPONSE"
    | "API_ERROR"
    | "EMPTY_INPUT";
  public readonly userMessage: string;
  constructor(
    code: ClaudeEvaluationError["code"],
    message: string,
    userMessage: string,
  ) {
    super(message);
    this.code = code;
    this.userMessage = userMessage;
  }
}

function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced && fenced[1]) return fenced[1].trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) {
    return text.slice(start, end + 1);
  }
  return text.trim();
}

async function callOnce(
  rubric: Rubric,
  syllabusText: string,
  retryHint?: string,
): Promise<string> {
  const userPrompt = (
    retryHint
      ? `${buildUserPrompt(rubric, syllabusText)}\n\nLƯU Ý: ${retryHint}`
      : buildUserPrompt(rubric, syllabusText)
  ).trim();

  const systemPrompt = `${SYSTEM_PROMPT}\n\n${buildRubricBlock(rubric)}`.trim();

  if (userPrompt.length === 0 || systemPrompt.length === 0) {
    throw new ClaudeEvaluationError(
      "EMPTY_INPUT",
      `Empty prompt before sending to Claude (user=${userPrompt.length}, system=${systemPrompt.length}).`,
      "Không tạo được prompt cho AI từ nội dung đề cương. Vui lòng kiểm tra lại file.",
    );
  }

  const response = await claudeClient().messages.create({
    model: CLAUDE_MODEL,
    max_tokens: CLAUDE_MAX_TOKENS,
    system: systemPrompt,
    messages: [
      {
        role: "user",
        content: [{ type: "text", text: userPrompt }],
      },
    ],
  });

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();

  if (text.length === 0) {
    throw new ClaudeEvaluationError(
      "INVALID_RESPONSE",
      `Claude trả về response rỗng (stop_reason=${response.stop_reason ?? "unknown"}).`,
      "Hệ thống AI trả về kết quả rỗng. Vui lòng thử lại.",
    );
  }
  return text;
}

export async function evaluateSyllabus(
  rubric: Rubric,
  rawSyllabusText: string,
): Promise<EvaluationResult> {
  const syllabusText = rawSyllabusText.trim().slice(0, MAX_TEXT_CHARS);
  if (syllabusText.length < 50) {
    throw new ClaudeEvaluationError(
      "EMPTY_INPUT",
      "Syllabus text quá ngắn.",
      "Nội dung đề cương quá ngắn hoặc không trích xuất được. Vui lòng kiểm tra lại file.",
    );
  }

  const attempt = async (hint?: string): Promise<EvaluationResult> => {
    let raw: string;
    try {
      raw = await callOnce(rubric, syllabusText, hint);
    } catch (err) {
      if (err instanceof Anthropic.APIError) {
        if (err.status === 429) {
          throw new ClaudeEvaluationError(
            "RATE_LIMIT",
            `Claude rate limit: ${err.message}`,
            "Hệ thống đang quá tải. Vui lòng thử lại sau ít phút.",
          );
        }
        if (err.status === 400) {
          throw new ClaudeEvaluationError(
            "API_ERROR",
            `Claude API 400: ${err.message}`,
            "Yêu cầu gửi lên AI không hợp lệ. Vui lòng thử lại với file khác.",
          );
        }
        if (err.status && err.status >= 500) {
          throw new ClaudeEvaluationError(
            "API_ERROR",
            `Claude API error ${err.status}: ${err.message}`,
            "Dịch vụ AI tạm thời không phản hồi. Vui lòng thử lại sau.",
          );
        }
      }
      if (err instanceof Anthropic.APIConnectionTimeoutError) {
        throw new ClaudeEvaluationError(
          "TIMEOUT",
          "Claude request timeout.",
          "Quá trình đánh giá kéo dài quá lâu. Vui lòng thử lại với file ngắn hơn.",
        );
      }
      if (err instanceof ClaudeEvaluationError) throw err;
      throw new ClaudeEvaluationError(
        "API_ERROR",
        err instanceof Error ? err.message : String(err),
        "Có lỗi khi gọi dịch vụ AI. Vui lòng thử lại.",
      );
    }

    const jsonText = extractJson(raw);
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch (err) {
      throw new ClaudeEvaluationError(
        "INVALID_RESPONSE",
        `JSON parse failed: ${err instanceof Error ? err.message : String(err)}. Raw: ${raw.slice(0, 500)}`,
        "Kết quả AI trả về không hợp lệ. Vui lòng thử lại.",
      );
    }
    const result = EvaluationResultSchema.safeParse(parsed);
    if (!result.success) {
      throw new ClaudeEvaluationError(
        "INVALID_RESPONSE",
        `Schema validation failed: ${result.error.message}`,
        "Kết quả AI trả về không khớp định dạng yêu cầu.",
      );
    }
    return result.data;
  };

  try {
    return await attempt();
  } catch (err) {
    if (err instanceof ClaudeEvaluationError && err.code === "INVALID_RESPONSE") {
      return await attempt(
        "Response trước đó không đúng format. Trả về CHỈ một JSON object hợp lệ, đầy đủ key 'scores' cho mọi tiêu chí của rubric.",
      );
    }
    throw err;
  }
}
