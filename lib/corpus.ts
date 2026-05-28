// Mock retrieval corpus for the hackathon. Three chunks indexed in-memory,
// keyword-scored against the user's question. Production replaces this
// with pgvector or similar; the contract on top stays the same.

export type Chunk = {
  id: string;
  text: string;
  keywords: string[];
  manual: string;
  page: number;
};

export const CHUNKS: Chunk[] = [
  {
    id: "carrier-24abc6-fault-tree-cap",
    text: "On 24ABC6 units exhibiting no cool air with audible buzzing from the outdoor unit and a non-spinning condenser fan, the start capacitor (P/N HC93BA011) is the most common point of failure. Inspect the capacitor for bulging on the top vent or visible electrolyte discharge. Failure rate at 7+ years: 38% (field data, 2014–2024).",
    keywords: ["capacitor", "buzz", "buzzing", "no cool air", "fan not spinning", "carrier", "24abc6", "bulged", "bulging", "diagnose", "diagnosis"],
    manual: "Carrier 24ABC6 service manual",
    page: 47,
  },
  {
    id: "carrier-24abc6-parts-table-cap",
    text: "HC93BA011 — Start capacitor, dual run, 35/5 µF, 370 VAC. List price $42.18. Labor estimate: 0.5 hr R&R. Stocked at Ferguson, Johnstone, RE Michel. Compatible with 24ABC6 1.5–3 ton residential units.",
    keywords: ["part", "parts", "hc93ba011", "capacitor", "price", "cost", "labor", "replacement", "sku", "recommend", "buy"],
    manual: "Carrier 24ABC6 service manual",
    page: 112,
  },
  {
    id: "trane-xr15-pressure-switch",
    text: "When a Trane XR15 condenser reports a low-pressure lockout (P-2 fault code) without a refrigerant leak detected, the most common root cause is a failed pressure switch on the suction line. Replace before suspecting the compressor.",
    keywords: ["trane", "xr15", "pressure switch", "p-2", "lockout", "low pressure", "low-pressure"],
    manual: "Trane XR15 service guide",
    page: 89,
  },
];

// Toy keyword scorer. Returns a confidence in [0, 1] based on how many
// of the chunk's keywords appear in the question. Production replaces
// this with cosine similarity over embeddings.
export function retrieveTopChunk(question: string): { chunk: Chunk; confidence: number } | null {
  const q = question.toLowerCase();
  let best: { chunk: Chunk; confidence: number } | null = null;

  for (const chunk of CHUNKS) {
    const hits = chunk.keywords.filter((kw) => q.includes(kw.toLowerCase())).length;
    if (hits === 0) continue;
    // Saturate at ~3 keyword hits → confidence approaches 1.0
    const confidence = Math.min(1, 0.45 + hits * 0.18);
    if (best == null || confidence > best.confidence) {
      best = { chunk, confidence };
    }
  }

  return best;
}

export const CONFIDENCE_THRESHOLD = 0.6;
