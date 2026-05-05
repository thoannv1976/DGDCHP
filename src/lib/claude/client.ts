import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { CLAUDE_TIMEOUT_MS } from "@/lib/constants";

let client: Anthropic | null = null;

export function claudeClient(): Anthropic {
  if (client) return client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not configured.");
  }
  client = new Anthropic({
    apiKey,
    timeout: CLAUDE_TIMEOUT_MS,
    maxRetries: 2,
  });
  return client;
}
