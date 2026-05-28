---
date: 2026-05-27
topic: citation-first-ux
---

# Citation-First UX

## Summary

Make the grounding bet visible during the hackathon demo: every AI message renders one of exactly two states — a *grounded* answer with an inline visual citation (pre-rendered manual page crop with baked-in yellow highlight) or a *refused* answer with an escalation prompt. There is no third state. The UI layer enforces the strategy that every answer is either tied to a real service manual or explicitly declined.

---

## Problem Frame

Judges at the hackathon will see ~40 AI demos in one day. Most will claim "grounded in real data" without showing the data. RAG hallucinations are a known failure mode — Stanford found legal RAG tools hallucinate 17–33% of responses — and judges have been trained by that history to discount unverified AI claims.

CoTool's `STRATEGY.md` commits to a grounding bet: *"Win by grounding every answer in the actual service manual for the specific unit on the job, so apprentices and shop owners trust the output enough to act on it."* That bet only pays off in front of judges if the grounding is **visually undeniable** — text citations like "Source: Carrier 24ABC6 manual, p.47" look fabricable and earn no extra credit over the dozens of demos that do the same.

The cost of the existing PRD baseline (plain text citation under each AI message) is invisibility of the moat. The cost of the ceiling (interactive PDF viewer) is build-time and demo-time fragility on a 24-hour budget. The system needs a middle that delivers the visceral proof without the engineering load.

---

## Actors

- A1. **Demo presenter (Mike persona)** — drives the demo on a phone-mirrored projector. Sees the same UI as a field tech would.
- A2. **Judge** — observes the demo and decides whether the grounding bet is credible. Memory-bound (40 demos/day) and skeptical (knows RAG hallucinates). May ask questions in Q&A.
- A3. **Claude diagnostic agent** — produces answers constrained to the system rules below. Cites at most one manual chunk per turn; refuses when retrieval confidence is below threshold.

---

## Key Flows

- F1. **Scripted Carrier diagnosis (hero flow)**
  - **Trigger:** Presenter voice input — *"No cool air, hearing a buzz outside, fan not spinning."*
  - **Actors:** A1, A2, A3
  - **Steps:** (1) presenter speaks symptom; (2) AI retrieves Carrier 24ABC6 fault-tree section, confidence above threshold; (3) AI returns ranked hypothesis (start capacitor); (4) UI renders grounded-answer state with pre-rendered crop of the fault-tree section, yellow highlight on the relevant paragraph, slow-mo zoom animation; (5) presenter confirms observation; (6) AI cites parts table for the capacitor SKU; UI renders second grounded answer with parts-table crop.
  - **Outcome:** Judge sees two visual citations grounded in real document layout. The grounding bet is on screen, not just claimed.
  - **Covered by:** R1, R2, R3, R5, R6

- F2. **Off-manual question (refusal path)**
  - **Trigger:** Presenter or judge asks a question outside the indexed corpus or below retrieval confidence threshold (e.g., *"can I just bypass the capacitor?"*).
  - **Actors:** A1 or A2, A3
  - **Steps:** (1) question fires; (2) retrieval returns no chunk above confidence threshold; (3) UI renders refused-answer state — no crop, no quote, just a refusal block with an *"Escalate to senior tech?"* CTA.
  - **Outcome:** Judge sees the AI decline rather than fabricate. The refusal itself is a trust signal.
  - **Covered by:** R1, R4, R7

- F3. **In-corpus but no pre-rendered crop (fallback path)**
  - **Trigger:** Judge or presenter asks about a Trane or Goodman scenario that is indexed in the corpus but does not have a pre-rendered image crop.
  - **Actors:** A1 or A2, A3
  - **Steps:** (1) retrieval returns chunk above confidence threshold; (2) no pre-rendered image exists for the citation; (3) UI renders grounded-answer state with a *blockquote text excerpt* (styled quote + manual reference + page number) instead of an image crop.
  - **Outcome:** Judge sees a degraded-but-honest citation. The visual difference between "we have a crop" and "we only have text" is itself information.
  - **Covered by:** R1, R8

---

## Requirements

**Output state machine**

- R1. Every AI message renders exactly one of three output states: `grounded-crop`, `grounded-text`, or `refused`. The UI must never render an answer without a citation, never render a citation without an answer, and never show partial-state fallbacks (e.g., grey text or "(citation pending)").
- R2. The `grounded-crop` state renders an inline image crop of the cited manual paragraph with a pre-baked yellow highlight, a one-line reference (*"Carrier 24ABC6 service manual, p.47"*), and a slow-mo expand animation triggered on message render.
- R3. The `grounded-text` state renders a styled blockquote of the cited paragraph text, the same one-line reference, but no image. Visually distinct from `grounded-crop` so the difference is legible to a judge.
- R4. The `refused` state renders a short refusal message (*"I don't have a grounded answer for that in the current manuals. Want me to escalate to a senior tech?"*) and an *"Escalate"* CTA. No image, no excerpt, no partial information.

**System constraints**

- R5. The AI system prompt must constrain the model to cite at most one manual chunk per turn. When multiple chunks are relevant, the model picks the one that most directly answers the question and cites only that one. No multi-citation UI is built.
- R6. Retrieval confidence threshold gates the state machine: above threshold → `grounded-crop` or `grounded-text` depending on crop availability; below threshold → `refused`. The threshold value is a tunable constant; not exposed in the UI.
- R7. Refusal must not be wordsmithed by the model on the fly. The refusal block uses a fixed message template so the trust signal is consistent across demos and so the wording cannot drift into hallucinated explanations.

**Citation surface**

- R8. Pre-rendered image crops are produced for two specific scenarios for the hackathon demo: (a) the Carrier 24ABC6 fault-tree section that diagnoses capacitor-on-buzz, and (b) the Carrier 24ABC6 parts/specs table that names the correct capacitor SKU. Crops are tight (3–5 lines of visible text), pre-highlighted, and stored as static assets.
- R9. A persistent header bar at the top of the chat screen displays the currently loaded manual context (*"Source loaded: Carrier 24ABC6 service manual"*). The header is visible from the moment the chat opens (t=0 of the demo), before any AI message exists.

**Demo surface**

- R10. The UI is designed for a phone-mirrored projector (portrait, ~390px effective width). No desktop-only layouts. No side panels. All citation surfaces (header, inline crops, blockquotes, refusal blocks) live in the vertical chat flow.

---

## Acceptance Examples

- AE1. **Covers R1, R2, R6.** Given the corpus is loaded and retrieval confidence on a question is above threshold and a pre-rendered crop exists for the citation, when the AI responds, the UI renders the `grounded-crop` state with the cited paragraph image, yellow highlight, page reference, and slow-mo expand animation. The chat does not render any non-grounded fallback content.

- AE2. **Covers R1, R3, R8.** Given the corpus is loaded and retrieval confidence is above threshold but no pre-rendered crop exists for the cited chunk, when the AI responds, the UI renders the `grounded-text` state with a styled blockquote excerpt and page reference. No image is shown.

- AE3. **Covers R1, R4, R6, R7.** Given retrieval confidence on a question falls below threshold, when the AI responds, the UI renders the `refused` state with the fixed-template refusal message and the *"Escalate to senior tech?"* CTA. No partial answer, no quote, no image.

- AE4. **Covers R5.** Given a question whose strongest grounded answer requires combining two manual sections, when the AI responds, the system prompt forces selection of one section; the UI renders one `grounded-crop` or `grounded-text` block citing only that section. The AI does not gesture at the second source in prose without citation.

- AE5. **Covers R9.** Given the demo opens on the chat screen, when the screen first paints (before any AI or user message exists), the header bar showing the loaded manual context is already visible.

---

## Success Criteria

- A judge who watched the demo can answer the question *"how did they avoid hallucinations?"* by describing a specific UI moment they saw — the highlighted paragraph crop, the refusal block, or the loaded-manual header — rather than by repeating a claim the presenter made.
- The demo's scripted Carrier flow produces two `grounded-crop` renders (diagnosis + part recommendation), zero `refused` renders, and zero rendering failures across three rehearsal runs.
- A `ce-plan` invocation against this document does not need to invent the output state names, the UI surface boundaries, or the AI behavior constraints — those are defined here. Planning fills in libraries, file layout, schema, and animation implementation.

---

## Scope Boundaries

- No interactive PDF viewer (PDF.js or equivalent). Citation crops are static images.
- No multi-citation UI. The model is constrained to cite one source per turn.
- No expansion or modal interaction on citation crops beyond the auto-zoom on render. Tap-to-zoom is a nice-to-have, not required for hackathon.
- No desktop-only layouts. The phone-portrait viewport is the only target.
- No threshold-tuning UI for retrieval confidence. The threshold is a constant.
- No crop pre-rendering for Trane or Goodman scenarios. Those scenarios use the `grounded-text` fallback if they're in the corpus, or `refused` if they're not.
- No history view, no "previously cited sources" panel, no citation-export feature.
- No customer-facing surface in scope here. This document covers the tech-facing diagnostic chat only.

---

## Key Decisions

- **High-mid render approach (pre-rendered image crops) over interactive PDF.js:** Visceral proof (judge sees actual document layout, real typography, baked-in highlight) without runtime risk. PDF.js is heavy on PWA mobile, fights its own zoom controls, and is 5–7 hours of build for marginal trust gain.
- **Inline-with-message layout over side panel:** Phone-portrait viewport (~390px) cannot afford a side panel. Inline citations are also the native mobile chat pattern (iMessage, WhatsApp), so the judge reads them without learning anything new.
- **Three-state output (`grounded-crop` / `grounded-text` / `refused`) over a graceful-but-fuzzy single state:** Forces the strategic constraint into the UI layer. The AI cannot render a non-grounded answer because the rendering component does not have a state for it. This is the F4.7 "schema-enforced citation" idea from ce-ideate, re-implemented at the UI layer instead of the DB layer (cheaper for 24h).
- **One citation per turn, enforced in the system prompt:** Avoids building multi-citation UI for marginal value. Forces the model to pick the most-directly-relevant chunk, which is itself information for the user.
- **Pre-render scope limited to two scripted Carrier crops:** Time spent over-preparing for hypothetical stump-the-AI scenarios is taken from hero-flow polish. Blockquote fallback is differentiated enough on its own; the *graceful degradation* from crop → text → refusal is itself a trust signal.
- **Fixed-template refusal text over model-generated refusals:** Prevents the model from drifting into hallucinated explanations of why it can't answer.
- **Persistent loaded-manual header at t=0:** Preserves the seed's "visible from t=0" intent without committing to a full side panel. Trivial to build, high signal value.

---

## Dependencies / Assumptions

- Assumes the diagnostic chat pipeline supports a retrieval-confidence score on each chunk. If the retrieval library used (TBD in planning) returns chunks without scores, the threshold gate cannot be implemented as specified; refusal would have to be triggered by a different signal (no chunks returned, etc.).
- Assumes the Anthropic Claude system prompt can reliably enforce "cite one source per turn" — backed by external context that current frontier models follow this kind of constraint when it's stated explicitly in the system prompt.
- Assumes pre-rendered crops can be produced manually before the demo (~30 min of work) — no automated crop pipeline is in scope.
- Assumes the corpus indexes the full 2014 Carrier 24ABC6 service manual deeply enough that the fault-tree and parts-table sections are reliably retrievable.
- Assumes the demo will be shown on a phone-mirrored projector — not a laptop screen with a webcam aimed at a phone, and not a desktop browser. This shapes R10.

---

## Outstanding Questions

### Resolve Before Planning

- *(none — all product decisions resolved during brainstorm)*

### Deferred to Planning

- [Affects R6][Technical] What numeric value should the retrieval confidence threshold be set to? Likely empirical — tune during the build against the hero-flow query.
- [Affects R2][Technical] What CSS animation library or pattern delivers the slow-mo zoom expand most cleanly on a PWA mobile target? Native CSS transforms vs. Framer Motion vs. a lighter animation primitive.
- [Affects R8][Technical] What image dimensions and format optimize for crop legibility on a ~390px viewport while keeping the slow-mo zoom legible? Likely 2x or 3x retina assets.
- [Affects R5][Needs research] Does Claude reliably honor "cite at most one source per turn" via system prompt alone, or does the retrieval layer need to enforce by passing only one chunk into the context window? Test during build.
- [Affects R3][Technical] What is the visual differentiation between `grounded-crop` and `grounded-text` states — border color, icon, layout shift? Resolved during design pass in planning.
