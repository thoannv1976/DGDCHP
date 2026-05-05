import "server-only";
import { ALLOWED_MIME_TYPES, type AllowedMimeType } from "@/lib/constants";
import { parseDocx } from "./docx";
import { parsePdf } from "./pdf";

export class ParseError extends Error {
  public readonly userMessage: string;
  constructor(message: string, userMessage: string) {
    super(message);
    this.userMessage = userMessage;
  }
}

export function isAllowedMime(mime: string): mime is AllowedMimeType {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(mime);
}

export async function parseSyllabus(
  buffer: Buffer,
  mimeType: AllowedMimeType,
): Promise<string> {
  try {
    const text =
      mimeType === "application/pdf"
        ? await parsePdf(buffer)
        : await parseDocx(buffer);
    if (text.length < 50) {
      throw new ParseError(
        "Parsed text too short.",
        "Không trích xuất được nội dung từ file. File có thể bị scan ảnh hoặc rỗng.",
      );
    }
    return text;
  } catch (err) {
    if (err instanceof ParseError) throw err;
    throw new ParseError(
      `Parse failed: ${err instanceof Error ? err.message : String(err)}`,
      "Không thể đọc nội dung file. Vui lòng kiểm tra file có hợp lệ không.",
    );
  }
}
