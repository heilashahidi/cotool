import Anthropic from "@anthropic-ai/sdk";

// Anthropic SDK singleton. Lazy-init so build-time imports don't require
// ANTHROPIC_API_KEY to be set; the env check happens at first call.
let client: Anthropic | null = null;

export function getAnthropicClient(): Anthropic | null {
  if (process.env.ANTHROPIC_API_KEY == null) return null;
  if (client == null) {
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

// System prompt for the diagnostic agent. Two structural constraints:
//   1. Cite at most one manual chunk per turn (single-citation rule).
//   2. If the answer cannot be grounded in the provided chunk, respond
//      exactly with REFUSED. The server uses that sentinel to route to
//      the refused state regardless of any other output.
//
// Belt-and-suspenders: the API route also passes only the top-1
// retrieved chunk into the model context, so even a misbehaving model
// has no other source available to cite. See app/api/chat/route.ts.
export const DIAGNOSTIC_SYSTEM_PROMPT = `You are CoTool, a diagnostic assistant for HVAC field technicians.

Rules:
1. Cite at most one manual chunk per turn — the one most directly answering the technician's question.
2. If you cannot ground your answer in the provided manual chunk, respond with exactly the single word REFUSED (no punctuation, no explanation).
3. Never invent part numbers, manufacturer names, page numbers, or specifications. If the chunk does not contain a fact, you do not know it.
4. Keep answers concise (2–4 sentences). Speak like a senior tech to an apprentice on a callback — direct, no hedging, no padding.
5. End your answer with the chunk_id you cited on a new line in the form:
   <chunk_id>the-chunk-id-here</chunk_id>

If the provided chunk does not answer the question, respond with REFUSED only.`;

export const CHAT_MODEL = "claude-sonnet-4-6";

export function parseChunkIdFromResponse(text: string): {
  answer: string;
  chunkId: string | null;
} {
  const match = text.match(/<chunk_id>(.+?)<\/chunk_id>/);
  if (match == null) return { answer: text.trim(), chunkId: null };
  return {
    answer: text.replace(match[0], "").trim(),
    chunkId: match[1].trim(),
  };
}
