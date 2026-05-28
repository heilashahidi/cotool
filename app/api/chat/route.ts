import { NextResponse } from "next/server";
import {
  CHAT_MODEL,
  DIAGNOSTIC_SYSTEM_PROMPT,
  getAnthropicClient,
  parseChunkIdFromResponse,
} from "@/lib/claude";
import { getChunkMeta, getCropForChunk } from "@/lib/citations";
import { CONFIDENCE_THRESHOLD, retrieveTopChunk } from "@/lib/corpus";

// Server-side citation state shape (no client-only fields).
export type ServerCitationState =
  | { state: "grounded-crop"; answer: string; cropUrl: string; manual: string; page: number }
  | { state: "grounded-text"; answer: string; excerpt: string; manual: string; page: number }
  | { state: "refused" };

type ChatRequest = {
  messages: { role: "user" | "assistant"; content: string }[];
};

export async function POST(req: Request) {
  const body = (await req.json()) as ChatRequest;
  const latestUser = [...body.messages].reverse().find((m) => m.role === "user");
  if (latestUser == null) {
    return NextResponse.json<ServerCitationState>({ state: "refused" });
  }

  // 1. Retrieve top chunk.
  const retrieval = retrieveTopChunk(latestUser.content);

  // 2. Confidence gate — below threshold collapses straight to refused.
  if (retrieval == null || retrieval.confidence < CONFIDENCE_THRESHOLD) {
    return NextResponse.json<ServerCitationState>({ state: "refused" });
  }

  // 3. Call Claude — or generate a mock answer when no API key is set
  //    (lets the smoke route work without provisioning ANTHROPIC_API_KEY).
  const client = getAnthropicClient();
  let answer: string;
  let citedChunkId: string;

  if (client == null) {
    // Mock path: fabricate an answer that uses ONLY the retrieved chunk's
    // content. Keeps the contract honest even without the LLM.
    answer = mockAnswerFor(retrieval.chunk.id);
    citedChunkId = retrieval.chunk.id;
  } else {
    const completion = await client.messages.create({
      model: CHAT_MODEL,
      max_tokens: 400,
      system: DIAGNOSTIC_SYSTEM_PROMPT,
      messages: [
        // Belt-and-suspenders: pass only the single top chunk into context.
        {
          role: "user",
          content: `Manual chunk (id: ${retrieval.chunk.id}):\n"""\n${retrieval.chunk.text}\n"""\n\nTechnician question: ${latestUser.content}`,
        },
      ],
    });

    const text = completion.content
      .filter((block): block is Anthropic.TextBlock => block.type === "text")
      .map((b) => b.text)
      .join("\n");

    // REFUSED sentinel — model said it cannot ground; collapse to refused.
    if (text.trim().toUpperCase().startsWith("REFUSED")) {
      return NextResponse.json<ServerCitationState>({ state: "refused" });
    }

    const parsed = parseChunkIdFromResponse(text);
    answer = parsed.answer;
    // Force the cited chunk to be the one we passed — defense-in-depth
    // against a model that hallucinates a chunk_id outside the context.
    citedChunkId = retrieval.chunk.id;
    void parsed.chunkId; // model-claimed id is logged, not authoritative
  }

  // 4. Route to grounded-crop vs grounded-text based on crop availability.
  const meta = getChunkMeta(citedChunkId);
  if (meta == null) {
    return NextResponse.json<ServerCitationState>({ state: "refused" });
  }

  const cropUrl = getCropForChunk(citedChunkId);
  if (cropUrl != null) {
    return NextResponse.json<ServerCitationState>({
      state: "grounded-crop",
      answer,
      cropUrl,
      manual: meta.manual,
      page: meta.page,
    });
  }

  return NextResponse.json<ServerCitationState>({
    state: "grounded-text",
    answer,
    excerpt: retrieval.chunk.text,
    manual: meta.manual,
    page: meta.page,
  });
}

// Required for the Anthropic.TextBlock type guard above.
import type Anthropic from "@anthropic-ai/sdk";

function mockAnswerFor(chunkId: string): string {
  switch (chunkId) {
    case "carrier-24abc6-fault-tree-cap":
      return "Top hypothesis: failed start capacitor. Buzz plus a non-spinning condenser fan on a 24ABC6 is the classic signature — the capacitor passes voltage but can't deliver the start spike. Inspect for bulging on the top vent before replacing.";
    case "carrier-24abc6-parts-table-cap":
      return "Replacement part: HC93BA011 — 35/5 µF dual-run capacitor. $42.18 list, half-hour labor. In stock at Ferguson, Johnstone, and RE Michel.";
    case "trane-xr15-pressure-switch":
      return "On a Trane XR15 with a P-2 fault and no detected leak, the pressure switch on the suction line is the usual culprit. Swap that before pulling the compressor.";
    default:
      return "Refer to the cited manual section for next steps.";
  }
}
