---
name: CoTool
last_updated: 2026-05-27
---

# CoTool Strategy

## Target problem

When a 2nd-year HVAC apprentice on a solo call hits something they don't know, the only path forward is calling a senior tech — and the senior tech is busy on their own job. Knowledge is bottlenecked behind one busy person who doesn't scale.

## Our approach

Win by grounding every answer in the actual service manual for the specific unit on the job, so apprentices and shop owners trust the output enough to act on it (and bill from it) — instead of treating it as an "AI suggestion" they have to second-guess.

## Who it's for

**Primary:** 2nd–3rd year HVAC apprentices at small shops (1–10 trucks). They're hiring CoTool to close a job on their own when they hit something too technically advanced — without calling the shop.

## Key metrics

- **Escalation rate** — % of jobs where the apprentice still ended up calling the shop. Down = good. Direct test of the JTBD.
- **Time to first quote** — minutes from "tech walks up to the unit" to "quote sent to customer." Down = good.
- **Quote send rate** — % of generated quotes the tech actually sent vs. abandoned. Up = good. Trust signal — does the apprentice believe the output enough to put their name on it?
- **Grounded-answer rate** — % of AI responses whose recommended parts and diagnoses are traceable to a manual citation. Up = good. Direct test of the grounding bet.

## Tracks

### Grounded knowledge base

Service manuals indexed per model, parts catalog with real pricing, known failure modes by make/model. Every new model deepens the moat.

_Why it serves the approach:_ without it, the grounding bet has nothing to ground in.

### On-truck PWA

The phone-first app the tech opens in the driveway: camera capture, voice input, one-question-at-a-time chat, tolerant of spotty service. PWA (not native) so it ships fast and shops adopt without app-store friction.

_Why it serves the approach:_ grounded knowledge is useless if the tech can't reach it with greasy hands at 95°F.

### Trust surface

The features that make the output billable: inline manual citations, refusal to invent part numbers, clean customer-facing quote page.

_Why it serves the approach:_ apprentices won't put their name on it — and shop owners won't pay — without visible grounding.

### Shop adoption

The path from "one apprentice tried it on their phone" to "a 5-truck shop pays a monthly subscription." Multi-user accounts, shop-owner dashboard, billing.

_Why it serves the approach:_ the grounding bet only compounds if it lives inside shops, not just on individual phones.
