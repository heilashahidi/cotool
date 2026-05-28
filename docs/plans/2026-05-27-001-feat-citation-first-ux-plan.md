---
title: "feat: Citation-first UX for diagnostic chat"
type: feat
status: completed
date: 2026-05-27
origin: docs/brainstorms/2026-05-27-citation-first-ux-requirements.md
---

# feat: Citation-first UX for diagnostic chat

## Summary

Build the three-state citation surface (grounded-crop / grounded-text / refused) as a UI-layer state machine that every AI message in the diagnostic chat routes through. The state-machine component lands first, before any other diagnostic-chat UI work, so the citation contract is structurally impossible to bypass. Visual verification uses a dev-only preview route; no formal tests for hackathon scope.

---

## Problem Frame

CoTool's strategy commits to a "grounding bet" — every AI answer cited to a real service manual — but judges at the 24h demo will only believe the bet if the grounding is visually undeniable. Plain text citations look fabricable; an interactive PDF viewer is fragile under a 5-minute live demo. The brainstorm settled the *what* (pre-rendered image crops with baked-in highlights, inline below each AI message, with a structured refusal block when retrieval confidence falls below threshold). This plan settles the *how* and slots the work into the broader 24h build (see origin: `docs/brainstorms/2026-05-27-citation-first-ux-requirements.md`).

---

## Requirements

- R1. Every AI message renders exactly one of three output states: `grounded-crop`, `grounded-text`, or `refused`. No fourth state, no partial fallbacks. *(origin R1)*
- R2. The `grounded-crop` state renders an inline image with a baked-in yellow highlight, a one-line manual reference, and a slow-mo expand animation on render. *(origin R2)*
- R3. The `grounded-text` state renders a styled blockquote of the cited paragraph with the same one-line reference; visually distinct from `grounded-crop`. *(origin R3)*
- R4. The `refused` state renders a fixed-template refusal message and an "Escalate to senior tech?" CTA — no model-generated refusal text. *(origin R4, R7)*
- R5. The diagnostic-chat API constrains the model to cite at most one manual chunk per turn via system prompt. *(origin R5)*
- R6. Retrieval confidence above a tunable threshold routes to `grounded-crop` or `grounded-text` (depending on crop availability); below threshold routes to `refused`. *(origin R6)*
- R7. Two pre-rendered image crops exist for the scripted Carrier hero flow: the fault-tree section (capacitor diagnosis) and the parts/specs table (capacitor SKU). *(origin R8)*
- R8. A persistent header bar at the top of the chat screen displays the currently loaded manual context, visible from t=0 of the demo. *(origin R9)*
- R9. The UI is built for a phone-mirrored projector (portrait, ~390px effective width). No side panels, no desktop layouts. *(origin R10)*

**Origin actors:** A1 (Demo presenter / Mike persona), A2 (Judge), A3 (Claude diagnostic agent)
**Origin flows:** F1 (Scripted Carrier diagnosis), F2 (Off-manual question / refusal path), F3 (In-corpus but no pre-rendered crop / blockquote fallback)
**Origin acceptance examples:** AE1 (covers R1, R2, R6), AE2 (covers R1, R3, R8 → R7 here), AE3 (covers R1, R4, R6), AE4 (covers R5), AE5 (covers R9 → R8 here)

---

## Scope Boundaries

- No interactive PDF viewer (no PDF.js or equivalent). Citation crops are static images. *(origin)*
- No multi-citation UI. *(origin)*
- No tap-to-zoom interaction on crops beyond the auto-render zoom. *(origin)*
- No desktop layouts. *(origin)*
- No threshold-tuning UI. *(origin)*
- No pre-rendered crops for Trane or Goodman scenarios — those use blockquote fallback if in corpus, refusal if not. *(origin)*
- No history view, no citation export. *(origin)*
- No formal unit, integration, or e2e tests for the citation UI. Verification is visual via the dev preview route only. *(plan-time decision — hackathon scope)*
- No animation library added to package.json (Framer Motion, react-spring, etc.). Slow-mo zoom uses native CSS keyframes. *(plan-time decision)*

### Deferred to Follow-Up Work

- Wiring `CitationMessage` into the production diagnostic-chat screen — covered here as U6, but the *broader* diagnostic-chat UI (message history, voice input, loading states) is owned by the PRD's hours 5–9 block, not this plan.
- Pre-rendering crops for Trane / Goodman: separate follow-up after demo if stump-the-AI exposes consistent gaps.
- Tap-to-zoom interaction: nice-to-have post-hackathon.

---

## Context & Research

### Relevant Code and Patterns

- *None.* Repo is pre-dev — single "Initial commit" with `README.md`, `PRD`, `STRATEGY.md`, and `docs/brainstorms/2026-05-27-citation-first-ux-requirements.md`. No `package.json`, no `app/`, no `lib/`, no `components/`. This plan establishes the patterns it follows.

### Institutional Learnings

- *None.* `docs/solutions/` does not exist. Capture learnings via `/ce-compound` after the hackathon (single-citation enforcement rationale, threshold tuning, crop pre-render gotchas, mobile zoom-animation pitfalls).

### External References

- Anthropic Claude API system-prompt patterns for response constraint (enforced at message level, not just system level — pass the citation rule in both the system block and the per-turn instructions).
- Next.js 14 App Router `next/image` component for static asset rendering with built-in responsive sizing.

---

## Key Technical Decisions

- **State machine lives on the message component, not a higher provider.** Each AI message is its own self-contained citation block. Avoids prop-drilling state through a chat-level provider for a state that is intrinsically per-message.
- **Three-state discriminated union for the component contract.** `{ state: "grounded-crop" | "grounded-text" | "refused", ...payload }` — TypeScript enforces exhaustiveness so a fourth state cannot accidentally render.
- **Native CSS animation, no library.** A single `@keyframes` block + `transition: transform` on the image. Slow-mo zoom is one effect on one element; importing Framer Motion adds ~50KB for nothing.
- **PNG at 2x retina for crops, displayed at ~80% screen width.** Crisp text edges, no JPEG compression artifacts on highlighted paragraphs. Source crops captured tight (3–5 lines of paragraph + the yellow highlight rectangle).
- **System-prompt enforcement of "one citation per turn" + structured response schema.** Model returns `{ answer, citation: { manual, page, chunk_id, confidence } | null, refused: boolean }`; UI maps directly to state. Belt-and-suspenders: also pass at most one chunk into the model's context window, so even a misbehaving model has nothing else to cite.
- **Build the state machine + dev preview FIRST inside the PRD's hours 5–9 (Diagnostic chat) window.** Sequencing matters: building basic chat first and retrofitting citations usually means ripping out the message component. Land the citation contract before any chat UI exists.
- **Dev-only preview route as the test surface.** A `/dev/citation-states` page renders all three states with seeded data. The implementer (and demo presenter) verifies visually. No Jest/Vitest/Playwright in the 24h scope.

---

## Open Questions

### Resolved During Planning

- *Q: Animation library for slow-mo zoom?* → Native CSS keyframes + `transition: transform`. No new dependency.
- *Q: Image format and dimensions?* → PNG at 2x retina (~600×300 native, displayed at ~300×150 logical for paragraph-tight crops).
- *Q: Visual differentiation between `grounded-crop` and `grounded-text` states?* → grounded-crop: inline image with thin dotted border + small caption row. grounded-text: light-yellow-tinted blockquote with a left border in the same yellow + same caption row. refused: gray background + "Escalate to senior tech?" CTA button, no caption.
- *Q: Where does the state machine live?* → Per-message component (see Key Technical Decisions).
- *Q: Test approach for a 24h hackathon UI feature?* → Visual smoke only via dev preview route. No formal tests.

### Deferred to Implementation

- *Q: What numeric retrieval confidence threshold triggers `refused`?* → Empirical. Start at 0.6 (cosine similarity if using pgvector-style retrieval) and tune against the hero-flow query during the diagnostic-chat build.
- *Q: Does Claude reliably honor "cite at most one source per turn" via system prompt alone?* → Test during build. If unreliable, fall back to context-window enforcement (pass only the top-1 chunk to the model). The belt-and-suspenders approach in Key Technical Decisions is the safety net.
- *Q: Exact crop boundaries on the two pre-rendered Carrier scenarios?* → Manual visual-aesthetic choice during the pre-render step in U4. Aim for 3–5 lines of paragraph text plus the yellow highlight rectangle, no surrounding whitespace.

---

## High-Level Technical Design

> *This illustrates the intended approach and is directional guidance for review, not implementation specification. The implementing agent should treat it as context, not code to reproduce.*

```
Diagnostic chat screen
┌────────────────────────────────────────┐
│  ManualHeader  "Carrier 24ABC6 manual" │  ← R8, persists from t=0
├────────────────────────────────────────┤
│  user message: "no cool air, buzz..."  │
│                                        │
│  ai message → CitationMessage          │
│   state: "grounded-crop"               │
│   ┌──────────────────────────────┐     │
│   │   [pre-rendered PNG crop     │     │
│   │    with yellow highlight]    │     │
│   └──────────────────────────────┘     │
│   "Carrier 24ABC6 manual · p.47"       │
│                                        │
│  user message: "capacitor bulged"      │
│                                        │
│  ai message → CitationMessage          │
│   state: "refused"                     │
│   "I don't have a grounded answer..."  │
│   [ Escalate to senior tech? ]         │
│                                        │
└────────────────────────────────────────┘

State decision (server-side, in /api/chat):
  retrieval → top_chunk + confidence
  if confidence < THRESHOLD → state: "refused"
  else if crop_lookup[chunk_id] exists → state: "grounded-crop", crop_url
  else → state: "grounded-text", excerpt
```

---

## Output Structure

```
app/
  api/
    chat/
      route.ts                           # U5 — diagnostic chat endpoint, citation enforcement
  dev/
    citation-states/
      page.tsx                           # U2 — visual smoke route, NOT shipped to prod
components/
  CitationMessage.tsx                    # U1 — state-machine message component
  ManualHeader.tsx                       # U3 — persistent loaded-manual bar
  Chat.tsx                               # U6 — touches existing chat component (assumed to exist by U6 sequencing)
lib/
  citations.ts                           # U4 — chunk_id → crop image path lookup
  types.ts                               # U1 — CitationState discriminated union
public/
  citations/
    carrier-24abc6-fault-tree.png        # U4 — pre-rendered crop, 2x retina, baked highlight
    carrier-24abc6-parts-table.png       # U4 — pre-rendered crop, 2x retina, baked highlight
```

---

## Implementation Units

### U1. Citation message state-machine component

**Goal:** Build the single component every AI message renders through. Discriminated-union props enforce that no message can render without a citation state.

**Requirements:** R1, R2, R3, R4, R9

**Dependencies:** None — this lands first.

**Files:**
- Create: `components/CitationMessage.tsx`
- Create: `lib/types.ts`

**Approach:**
- `CitationState` TypeScript discriminated union in `lib/types.ts`: `{ state: "grounded-crop", answer, cropUrl, manual, page } | { state: "grounded-text", answer, excerpt, manual, page } | { state: "refused", onEscalate }`.
- `CitationMessage` component switches on `state` and renders the matching block. Use Tailwind for styling — phone-portrait viewport assumed (no responsive desktop logic).
- Slow-mo zoom on `grounded-crop`: an `@keyframes citation-zoom` block in `globals.css` or inline `<style>`, applied via a className that triggers on mount. Animation duration ~600ms, scale from 0.92 to 1.0, ease-out.
- Visual differentiation per Key Technical Decisions: dotted border on crop, yellow blockquote on text, gray panel + CTA on refused.

**Patterns to follow:** None established yet — this unit defines the project's component pattern.

**Test scenarios:**
- Test expectation: none for U1 in isolation — verified visually via U2 dev preview route, where seeded data renders all three states. *(hackathon scope: no formal tests on this plan; see Scope Boundaries)*

**Verification:**
- The discriminated union compiles with exhaustiveness — adding a hypothetical fourth state to the union forces a TypeScript error in the switch.
- All three states render without console errors in U2 preview route.

---

### U2. Dev-only preview route for visual smoke

**Goal:** Render all three citation states with seeded data on a single page so the citation contract can be verified visually without backend wiring. This is the plan's test surface.

**Requirements:** R1, R2, R3, R4 (verifies them via visual smoke)

**Dependencies:** U1

**Files:**
- Create: `app/dev/citation-states/page.tsx`

**Approach:**
- A single Next.js App Router page that renders three stacked `CitationMessage` instances — one per state — with hardcoded seed data.
- Use placeholder image asset paths for the `grounded-crop` state; the actual crops land in U4 but a 1×1 transparent or stand-in PNG keeps this route working until then.
- Add a small note at the top of the page: *"Dev-only — not shipped in production."* (No production gate needed for hackathon; just a visible label.)

**Patterns to follow:** Next.js 14 App Router page conventions (`page.tsx` default export).

**Test scenarios:**
- Test expectation: none — this route *is* the test for U1, U3, U4. Implementer opens it in a browser (and on a phone via local network IP) and confirms each state renders, the zoom animation fires on the grounded-crop block, and the layout fits a portrait phone viewport without horizontal scroll.

**Verification:**
- Page loads at `/dev/citation-states` with no console errors.
- All three states visibly distinguishable (image vs. blockquote vs. gray-panel-with-CTA).
- Slow-mo zoom animation visibly fires on the grounded-crop block when the page loads.

---

### U3. Persistent manual-loaded header bar

**Goal:** Render the always-visible header that surfaces *which* manual is loaded, so the grounding-bet trust signal is present from t=0 of the demo.

**Requirements:** R8

**Dependencies:** None (independent of U1 — both are pure UI components).

**Files:**
- Create: `components/ManualHeader.tsx`

**Approach:**
- A thin `<header>` element that renders `"Source loaded: Carrier 24ABC6 service manual"` with a small icon or color accent.
- Static text for the hackathon — the loaded manual is hardcoded to the demo scenario. No prop, no state.
- Designed to mount above any chat list. Sticky positioning so it stays visible during chat scroll.

**Patterns to follow:** None established — this is the second project component.

**Test scenarios:**
- Test expectation: none — verified visually in U2 (add an instance of `ManualHeader` to the top of the preview page).

**Verification:**
- Header visible from page load, before any AI/user messages render.
- Text and color remain legible on a phone-portrait viewport.

---

### U4. Pre-render Carrier hero-flow citation crops + lookup

**Goal:** Produce the two static image assets the scripted hero flow cites, and the chunk-id-to-asset-path lookup that maps retrieval results to the correct image.

**Requirements:** R7

**Dependencies:** None (asset prep is parallelizable with U1–U3).

**Files:**
- Create: `public/citations/carrier-24abc6-fault-tree.png`
- Create: `public/citations/carrier-24abc6-parts-table.png`
- Create: `lib/citations.ts`

**Approach:**
- *Manual asset step (not code):* Open the Carrier 24ABC6 service manual PDF in Preview / Photoshop / Figma. Identify the fault-tree paragraph that diagnoses *capacitor failure on buzz + fan not spinning*. Crop tight (3–5 lines of paragraph text), draw a yellow translucent rectangle over the relevant sentence, export at 2x retina (~600×300 PNG). Repeat for the parts-table row that lists the matching capacitor SKU.
- `lib/citations.ts` exports a const map: `{ "carrier-24abc6-fault-tree-cap": "/citations/carrier-24abc6-fault-tree.png", "carrier-24abc6-parts-table-cap": "/citations/carrier-24abc6-parts-table.png" }`. Chunk IDs match whatever convention the retrieval layer uses; for the hero flow they're hardcoded.
- Plus a helper: `getCropForChunk(chunkId): string | null` — returns the asset path or `null` so the server can route to `grounded-text` fallback when no crop exists.

**Patterns to follow:** Next.js `public/` directory convention for static assets.

**Test scenarios:**
- Test expectation: none — visual asset check via U2 preview route (point the `grounded-crop` seed at the real asset paths and confirm they render legibly on phone-portrait viewport).

**Verification:**
- Both PNGs exist in `public/citations/` at the expected paths.
- `getCropForChunk` returns the correct path for the two hero-flow chunk IDs and `null` for unknown IDs.
- Images legible at ~80% phone-width display (text not blurry, yellow highlight clearly visible).

---

### U5. Diagnostic chat API with citation enforcement

**Goal:** Build the `/api/chat` endpoint that calls Claude, enforces "one citation per turn" via system prompt + context-window discipline, and returns a structured response the UI maps directly to a `CitationState`.

**Requirements:** R5, R6

**Dependencies:** U4 (uses `getCropForChunk` to route between `grounded-crop` and `grounded-text`).

**Files:**
- Create: `app/api/chat/route.ts`
- Create: `lib/claude.ts` (Anthropic client setup + diagnostic system prompt)

**Approach:**
- POST endpoint accepts `{ messages, manualContext }` and returns one of:
  - `{ state: "grounded-crop", answer, cropUrl, manual, page }`
  - `{ state: "grounded-text", answer, excerpt, manual, page }`
  - `{ state: "refused" }`
- Retrieval step (assumed simple for hackathon: hardcoded chunks indexed in-memory or pulled from Supabase by similarity) returns `{ top_chunk, confidence }`.
- If `confidence < THRESHOLD` (start at 0.6, tune empirically) → return `refused`.
- Otherwise call Claude with the system prompt below + the single top chunk in the context window. Response includes `{ answer, chunk_id }`.
- Map: `getCropForChunk(chunk_id)` exists → `grounded-crop`; null → `grounded-text` with the chunk text as excerpt.
- System prompt template (directional, not literal): *"You are CoTool, a diagnostic assistant for HVAC field techs. Cite at most one manual chunk per turn — the one most directly answering the question. If you cannot ground your answer in the provided chunk, respond exactly: REFUSED. Never invent part numbers, manufacturer names, or pages."* The hardcoded `REFUSED` string is the server's signal to switch the response to the refused state.

**Technical design:** *(directional, not implementation spec)*

```
POST /api/chat
  body: { messages, manualContext }
  →
  topChunk = retrieve(latestUserMessage)
  if topChunk.confidence < 0.6:
    return { state: "refused" }
  modelOut = claude.chat({
    system: DIAGNOSTIC_SYSTEM_PROMPT,
    messages: [...messages, { role: "system", content: topChunk.text }]
  })
  if modelOut.startsWith("REFUSED"):
    return { state: "refused" }
  cropUrl = getCropForChunk(topChunk.id)
  return cropUrl
    ? { state: "grounded-crop", answer: modelOut, cropUrl, manual, page }
    : { state: "grounded-text", answer: modelOut, excerpt: topChunk.text, manual, page }
```

**Patterns to follow:** Next.js 14 App Router route handler conventions (`route.ts` with named HTTP-verb exports).

**Test scenarios:**
- Test expectation: none — verified during U6 integration via the actual chat UI (hardcoded retrieval makes this end-to-end testable by hand).

**Verification:**
- A request whose top chunk has confidence above threshold and has a pre-rendered crop returns `state: "grounded-crop"`.
- A request whose top chunk has confidence above threshold but no pre-rendered crop returns `state: "grounded-text"`.
- A request whose top chunk has confidence below threshold returns `state: "refused"` regardless of model output.
- The model's response (when not refused) cites only the chunk passed in context — no fabricated page numbers, no other manuals named.

---

### U6. Wire CitationMessage and ManualHeader into the chat screen

**Goal:** Connect the citation surface to the actual diagnostic-chat UI so every AI message in the demo flows through the state machine.

**Requirements:** R1, R8, R9

**Dependencies:** U1, U3, U5

**Files:**
- Modify: `components/Chat.tsx` (chat screen — exists by this point per the broader PRD's hours 5–9 block)

**Approach:**
- Mount `<ManualHeader />` above the message list.
- For every AI message, parse the `/api/chat` response into a `CitationState` and render via `<CitationMessage state={...} {...payload} />`. User messages continue rendering as plain text bubbles (out of scope for this plan).
- Wire the `onEscalate` handler on the refused state — for the hackathon, this is a console.log or no-op; the strategic placeholder matters more than the action.

**Patterns to follow:** Patterns established in U1, U3.

**Test scenarios:**
- Test expectation: none — verified end-to-end by walking the demo script in a browser on a phone-mirrored projector. Specifically: open the chat, speak the symptom, confirm the grounded-crop renders with slow-mo zoom; ask an off-manual question, confirm refused-state renders with the escalate CTA.

**Verification:**
- Walking the full F1 scripted Carrier flow renders exactly two `grounded-crop` messages (diagnosis + part recommendation) with their pre-rendered crops and correct page references.
- Walking F2 (off-manual question) renders a `refused` block with the fixed-template message and escalate CTA.
- `ManualHeader` is visible from page load before any messages exist.

---

## System-Wide Impact

- **Interaction graph:** The `CitationMessage` component is the choke point for all AI messages in the diagnostic chat. Any future chat feature (history, quote generation handoff, voice playback) must route AI messages through this component or break the strategy.
- **Error propagation:** The state machine handles three failure modes structurally — low confidence → refused, no chunk match → refused, model output starts with `REFUSED` → refused. There is no "broken" state because there is no fourth state.
- **State lifecycle risks:** None significant. Citations are per-message, not persisted, not reused across turns.
- **API surface parity:** The `/api/chat` response shape is the contract between the citation UI and any other client that uses diagnostic chat (none today; future shop-owner web view if it lands).
- **Integration coverage:** End-to-end visual check via U6 is the only integration coverage. Acceptable for hackathon, would be a gap in a production product.
- **Unchanged invariants:** N/A — this is greenfield work in a pre-dev repo.

---

## Risks & Dependencies

| Risk | Mitigation |
|------|------------|
| Claude does not reliably honor "cite at most one source per turn" via system prompt alone | Belt-and-suspenders: pass only the top-1 chunk into the context window so the model has no other source available to cite. Per Open Questions / Deferred. |
| Retrieval threshold of 0.6 turns out wrong (too many refused, or too many false-grounded) | Threshold is a single tunable constant in U5. Tune during build against the hero-flow query and 2–3 stump-the-AI rehearsal queries. |
| Pre-rendered crops look bad on phone-portrait viewport (text too small to read in a projector-mirror) | Tight crop guidance in U4 (3–5 lines max). Visual smoke via U2 confirms readability before committing to the assets. |
| Slow-mo zoom animation feels jittery on PWA mobile | Native CSS keyframes + `transition: transform` are GPU-accelerated. If still janky, drop animation duration to ~300ms or fall back to a static scale-in with no animation — neither breaks the grounding-bet trust signal. |
| Build sequencing slips and basic chat UI lands before U1/U2 | The Key Technical Decision is explicit about U1+U2 going first. If sequencing slips anyway, the cost is a small refactor of the chat message component to route through `CitationMessage` — recoverable, not catastrophic. |
| The `REFUSED` sentinel string is brittle (model paraphrases it) | If observed during build, switch the model output contract to a JSON object (`{ refused: true }` vs `{ answer, chunk_id }`) — more robust at the cost of one extra parse step. |

---

## Documentation / Operational Notes

- No production rollout. This is a hackathon demo build with a single hardcoded user; no monitoring, no flags, no deploys beyond the Vercel preview URL.
- The `/dev/citation-states` route remains in the codebase post-hackathon — useful debugging surface as the corpus grows.
- After the demo, write learnings to `docs/solutions/` via `/ce-compound`: threshold tuning notes, whether single-citation honoring required context-window enforcement, mobile zoom-animation pitfalls.

---

## Sources & References

- **Origin document:** `docs/brainstorms/2026-05-27-citation-first-ux-requirements.md`
- **Ideation source:** `docs/ideation/2026-05-27-hackathon-demo-readiness-ideation.md` (idea #1, marked Explored)
- **Strategy:** `STRATEGY.md` — grounding-bet approach, trust-surface track
- **PRD context:** `PRD` — broader 24h build schedule (this plan fits inside hours 5–9 / Diagnostic chat block)
- **Demo script:** `PRD` Demo script (5 minutes) section — defines the F1 hero flow this plan's pre-rendered crops cover
