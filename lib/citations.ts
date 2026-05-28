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

// Manual + page metadata for known chunks. Same lookup pattern; kept
// separate so the corpus layer can own metadata without owning rendering.
const CHUNK_META: Record<string, { manual: string; page: number }> = {
  "carrier-24abc6-fault-tree-cap": {
    manual: "Carrier 24ABC6 service manual",
    page: 47,
  },
  "carrier-24abc6-parts-table-cap": {
    manual: "Carrier 24ABC6 service manual",
    page: 112,
  },
};

export function getChunkMeta(chunkId: string): { manual: string; page: number } | null {
  return CHUNK_META[chunkId] ?? null;
}
