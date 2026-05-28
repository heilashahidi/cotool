// Maps chunk_id → static asset path for pre-rendered citation crops.
// Hero-flow scenarios live here. Chunks indexed in the corpus but
// without a pre-rendered crop return null and route to the
// grounded-text fallback path in /api/chat.
//
// NOTE: assets are SVG for the placeholder build (so the demo works
// without manual PDF cropping). The plan calls for PNG; swap in
// real PNG crops at the same paths (just change .svg → .png here and
// in public/citations/) before demo day.

const CROP_LOOKUP: Record<string, string> = {
  "carrier-24abc6-fault-tree-cap": "/citations/carrier-24abc6-fault-tree.svg",
  "carrier-24abc6-parts-table-cap": "/citations/carrier-24abc6-parts-table.svg",
};

export function getCropForChunk(chunkId: string): string | null {
  return CROP_LOOKUP[chunkId] ?? null;
}

// Chunk metadata (manual + page) lives on the Chunk itself in lib/corpus.ts —
// see retrieveTopChunk's return type. Citations.ts only owns the crop-asset
// mapping; one source of truth per concern.
