import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "@/lib/firebase/auth-server";
import { ClaudeEvaluationError } from "@/lib/claude/evaluate";
import { ParseError } from "@/lib/parsers";
import { RateLimitError } from "@/lib/rate-limit";

export function jsonError(
  message: string,
  status: number,
  extra?: Record<string, unknown>,
): NextResponse {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export function handleRouteError(err: unknown, requestId: string): NextResponse {
  if (err instanceof AuthError) {
    return jsonError(err.message, err.code === "UNAUTHORIZED" ? 401 : 403);
  }
  if (err instanceof ZodError) {
    return jsonError("Dữ liệu không hợp lệ.", 400, { issues: err.flatten() });
  }
  if (err instanceof RateLimitError) {
    return jsonError(err.message, 429, { retryAfterSec: err.retryAfterSec });
  }
  if (err instanceof ClaudeEvaluationError) {
    const status = err.code === "RATE_LIMIT" ? 429 : err.code === "TIMEOUT" ? 504 : 502;
    return jsonError(err.userMessage, status, { code: err.code });
  }
  if (err instanceof ParseError) {
    return jsonError(err.userMessage, 400);
  }
  console.error(`[route ${requestId}]`, err);
  return jsonError("Đã có lỗi xảy ra. Vui lòng thử lại.", 500);
}

export function newRequestId(): string {
  return Math.random().toString(36).slice(2, 10);
}
