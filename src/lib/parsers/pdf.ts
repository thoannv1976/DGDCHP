import "server-only";
// Avoid pdf-parse's index.js debug auto-run by importing the lib module directly.
import pdfParse from "pdf-parse/lib/pdf-parse.js";

export async function parsePdf(buffer: Buffer): Promise<string> {
  const result = await pdfParse(buffer);
  return result.text.replace(/\r\n/g, "\n").trim();
}
