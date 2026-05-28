---
date: 2026-05-27
topic: hackathon-demo-readiness
focus: what would make the 24-hour demo land hardest with judges
mode: repo-grounded
---

# Ideation: Hackathon Demo Readiness

## Grounding Context

**Codebase Context (CoTool):** Next.js 14 + TypeScript + Tailwind PWA. Supabase (Postgres + storage). Anthropic Claude vision + reasoning. OpenAI Whisper. Twilio. Pre-dev — docs only, no code yet. Single 24-hour build sprint.

**Product strategy:** Win by grounding every answer in the actual service manual for the specific unit on the job, so apprentices and shop owners trust the output enough to act on it (and bill from it) — not treat it as an "AI suggestion" to second-guess. Four tracks: Grounded knowledge base / On-truck PWA / Trust surface / Shop adoption. Metrics: Escalation rate ↓, Time to first quote ↓, Quote send rate ↑, Grounded-answer rate ↑.

**Demo script (PRD):** "Meet Mike, 2nd-year apprentice, first solo call, 2014 Carrier." Photo nameplate → voice symptom → AI ranked hypotheses (capacitor on top) → tech confirms → part recommendation → quote page → SMS → close "30 min of senior-tech mentorship in 90 sec" → Q&A. Total 5 min.

**Risks flagged by PRD:** Vision accuracy on dirty nameplates, Whisper latency, hallucinated part numbers (system-prompted to catalog only), wifi failure, API rate limits.

**External context:** ServiceTitan 2026 report — only 12% of contractors have AI embedded in field processes (field is the explicit gap). ServiceTitan Atlas operates on business data, not equipment+manual grounding. RAG demo-failure patterns: curated-data illusion, confident wrong answers (Stanford 17–33% legal RAG hallucination), retrieval brittleness on out-of-script judge questions. Cross-domain analogies: Abridge (clinical ambient AI, citation-first design), Procore Assist (construction photo-to-insight).

## Topic Axes

- N — Narrative & framing
- H — Hero-flow execution
- T — Trust signals visible to judges
- F — Failure-mode resilience
- C — Closing & memorability

## Ranked Ideas

### 1. Citation-first UX — manual visible from t=0 + slow-mo zoom on cite
**Description:** Make the actual service-manual PDF visible on screen from the first second of the demo (side panel, page already turned to the relevant fault tree). When the AI cites it on the diagnosis beat, the cited paragraph highlights in the already-visible PDF — and the UI freezes for ~2 seconds with a zoom-in on the highlighted paragraph before resuming. Grounding becomes a visceral on-screen artifact, not a footnote.
**Axis:** T (Trust signals)
**Basis:** `direct:` STRATEGY.md "Win by grounding every answer in the actual service manual for the specific unit on the job" + `external:` Abridge clinical AI shows transcript and citation side-by-side, always visible, never revealed-as-magic. Sports-broadcast slow-mo replay convention (NFL telestrator) maps directly — the replay forces the viewer to *feel* the proof.
**Rationale:** The grounding bet only pays off if judges *believe* the grounding. A citation that appears after the answer is theater; a citation that was visible before the answer cannot be theater. This is the most direct possible test of the strategy made visible.
**Downsides:** 2–3 hours of UI work; risk the visible PDF distracts from the chat UX or cramps mobile-screen layout. Need to decide PDF render approach (full PDF.js viewer vs. pre-rendered image excerpt vs. text-extracted highlight).
**Confidence:** 90%
**Complexity:** Medium
**Status:** Explored

### 2. Plant a refusal moment in the script
**Description:** Around minute 2:30 after the capacitor confirmation, Mike asks one deliberately off-manual question ("can I just bypass the capacitor?") and CoTool refuses: "I don't have a grounded answer for that in the Carrier 24ABC6 manual. Want me to escalate to a senior tech?" Demonstrates the guardrail working as the proof the guardrail exists.
**Axis:** T (Trust signals)
**Basis:** `reasoned:` Every AI demo at this hackathon shows the model succeeding — judges have seen 50 of them today. A live refusal-to-hallucinate is differentiated because it's the failure mode judges are trained to look for. + `external:` Stanford finding that legal RAG hallucinates 17–33% of responses; demonstrating refusal answers the unspoken "but does it hallucinate?" question inside the demo.
**Rationale:** Refusal is grounding's other half. Pre-empts the #1 Q&A curveball with a demonstration instead of a claim.
**Downsides:** Risks breaking the "AI is smart" beat; needs careful framing so refusal reads as discipline, not failure. Must also pass the test in unscripted Q&A.
**Confidence:** 85%
**Complexity:** Low (script + one system-prompt rule)
**Status:** Unexplored

### 3. Stump-the-AI live segment — 2-min hero + 3-min judge-supplied units
**Description:** Compress the scripted hero flow to 2 minutes. Spend the remaining 3 minutes letting judges name any HVAC unit, and CoTool pulls the manual and a top failure mode in under 10 seconds with a real citation. Demonstrates KB breadth, not just KB depth on the one Carrier.
**Axis:** T (Trust signals)
**Basis:** `direct:` STRATEGY.md lists "Grounded knowledge base" as the first track — every new model deepens the moat. Demos rarely show breadth of a knowledge base, only depth of one example. + `external:` Anthropic and OpenAI live demos in 2024–2026 increasingly use audience prompts for exactly this credibility reason — scripted scenarios can be cherry-picked; judge-supplied scenarios cannot.
**Rationale:** Converts the demo from a story into a stress test, which is the only thing that distinguishes a working product from a polished prototype at a hackathon. The credibility delta between "shows one diagnosis well" and "handles 5 random units" is enormous.
**Downsides:** Requires a real PDF-to-chunks ingestion across multiple OEMs (not 20 hand-curated Q&As) by demo time. Higher build risk. Needs a graceful "I don't have that unit — flag it?" path for out-of-KB names, which is itself a trust signal but adds branching.
**Confidence:** 70% (depends on KB depth shipping)
**Complexity:** Medium-High
**Status:** Unexplored

### 4. Judges photograph their own unit
**Description:** Print 4-color glossy nameplate photos of 3 real HVAC units (Carrier, Trane, Goodman; capacitor and model plate visible) and tape them around the venue. Judges photograph one with their own phone via a QR-linked PWA, speak the symptom into their phone, and receive the quote SMS on their own number. CoTool never touches a CoTool device.
**Axis:** H (Hero-flow execution)
**Basis:** `external:` Tabletop RPG convention — the DM never rolls for the player on a consequential check; witnessed randomness is the trust contract. Abridge demos famously hand the mic to clinicians in the room. + `reasoned:` The single biggest credibility risk in a hackathon demo is "this is rigged" — removing presenter hands from the input loop defeats that suspicion at zero cost.
**Rationale:** Judges leave with the quote SMS still in their phone — a 48-hour memory artifact. The grounding bet (manual citations, part numbers) becomes undeniable when it appears in the judge's own SMS thread.
**Downsides:** Tooling risk on judges' phones (PWA install friction, camera permissions, iOS vs Android quirks). Needs venue logistics (printed nameplates pre-cleared with hackathon org) and a QR-linked PWA path that handles cold opens cleanly.
**Confidence:** 75%
**Complexity:** Medium
**Status:** Unexplored

### 5. Phone-buzz SMS — promote from optional to required
**Description:** Get a judge's phone number at the start of the 5-minute slot. At minute 3:45 when the quote sends, it lands on their actual phone with an audible buzz during the demo. PRD currently flags SMS as optional and the second item on the cut list — this idea is the opposite move (commit harder).
**Axis:** C (Closing & memorability)
**Basis:** `direct:` Demo script line "send via SMS / show URL (judge's phone optional)." The optional flag is the friction. + `reasoned:` The buzz in the judge's pocket is the only demo moment that exists outside the laptop screen — it's the moment they describe to other judges in deliberation.
**Rationale:** Promoting SMS from a slide moment to a physical event in the room converts a demo into a memory.
**Downsides:** Logistics (whose number, when collected, fallback if no judge volunteers); Twilio rate-limit risk in the venue.
**Confidence:** 80%
**Complexity:** Low
**Status:** Unexplored

### 6. Pre-recorded backup video — doubles as marketing/recruiter asset
**Description:** At hour 20 of the 24-hour build, screen-record the full hero flow working perfectly with real audio. If wifi/Whisper/vision dies on stage, cut to the video mid-sentence — no apology, just narrate over it. The same 90 seconds becomes the landing-page hero loop, the YC/recruiter signal, the tweet asset.
**Axis:** F (Failure-mode resilience)
**Basis:** `reasoned:` Live demos stack four independent failure modes (wifi, mic, Whisper API, Claude API) inside a 5-minute window — a recorded hero eliminates all four. + `external:` Apple keynote product reveals are recorded; the "live demo or it didn't happen" rule is hackathon culture, not B2B sales culture.
**Rationale:** Same 90 seconds of recording solves three problems: eliminates worst-case demo failure, becomes the post-hackathon marketing asset, and is the YC application hero loop. One artifact, three roles.
**Downsides:** Burns 1–2 build hours at hour 20 when the team is tired; temptation to over-polish vs. ship.
**Confidence:** 95%
**Complexity:** Medium
**Status:** Unexplored

### 7. "12% vs 88%" callback arc
**Description:** Open the demo with: "12% of field techs use AI. We're here to ship the other 88%." Then never say it again until the closing line, where you replay the same SMS-to-customer moment with: "That's the 88%. That's the loop." A planted callback rewires the whole demo into a single arc.
**Axis:** C (Closing & memorability) / N (Narrative & framing)
**Basis:** `external:` ServiceTitan 2026 report — only 12% of contractors have AI embedded in field operations. Stand-up comedy callback structure (Mulaney, Burnham): plant in minute 1, detonate in minute 5; the audience does the connecting work. + `reasoned:` Closings are remembered exponentially better when the audience completes the structure themselves.
**Rationale:** Judges will see 30 demos today. The one with a callback is the one they retell at dinner. Retelling = winning.
**Downsides:** Stats can be challenged in Q&A — need the ServiceTitan source link ready. Risk of sounding glib if delivered poorly.
**Confidence:** 85%
**Complexity:** Very Low (script change only)
**Status:** Unexplored

## Rejection Summary

| # | Idea | Reason Rejected |
|---|------|-----------------|
| F1.1 | Dirty-nameplate stage prop | Tactical and good — folded into #4 (judges photograph) as the input-quality story |
| F1.2 | Streaming transcript word-by-word | Worth doing, but below meeting-test threshold — pure UI polish |
| F1.3 | Pre-warm the model 60s before stage | Standard demo prep — just do it |
| F1.7 | Pre-render the quote page | Engineering tactical, just do it |
| F1.8 | Visible 90-second timer on screen | "30 min in 90 sec" line already lands; timer adds noise |
| F2.1 | Cold-open in medias res | Common demo advice — not differentiated |
| F2.3 | Replace Whisper with local Web Speech API | Too expensive in 24h — rebuilding the voice pipeline is not a hero-flow improvement |
| F2.6 | Pre-rendered Q&A answer cards | 4+ hours of build for marginal Q&A value |
| F2.7 | End on "Approved" reply bubble | Depends on customer-reply infra; brittle — #5 captures the same moment more reliably |
| F2.8 | Offline-first demo (airplane mode) | Too expensive in 24h; strategically interesting but wrong horizon |
| F3.2 | Shop owner as protagonist | Reframes the whole pitch — bigger bet than the user's tactical scope |
| F3.3 | Customer on screen entire time (split pane) | Strong but #5 phone-buzz delivers customer-side proof more efficiently |
| F3.4 | Demo is pre-recorded on purpose (not as backup) | Higher-variance bet; #6 captures the upside without committing |
| F3.5 | Closing is callback-rate number | Specific number is invented (no real shop data); reasoned-only basis weaker than #7's external stat |
| F3.6 | Camera-only, no voice | Cuts a "wow" feature; weakens the demo richness |
| F4.1 | Public quote URL as permanent artifact | Should ship anyway as part of quote-page implementation |
| F4.2 | Real PDF-to-chunks ingestion pipeline | This *is* the strategy track, not a demo-day improvement (subsumed by #3) |
| F4.3 | /evals dashboard | 3+ hours of build for a feature most judges won't click |
| F4.5 | Mike's persistent notebook | Extra schema + UI for ~24h; below the leverage threshold |
| F4.6 | Cached golden-path with live fallback | Standard engineering — just do it |
| F4.7 | Schema-enforced citation FK | Engineering discipline, not a demo move (brainstorm-worthy separately) |
| F4.8 | Phone-mirrored projector demo | Just do it (PWA + phone = the right surface); not a discussion-worthy alternative |
| F5.1 | Aviation pre-flight callout | Too quirky for a 24h MVP; risk of cosplay |
| F5.3 | Mise-en-place silent pan cold-open | Strong but #1 already makes the manual visible from t=0 |
| F5.5 | Surgical vitals HUD | Adds UI complexity; #2 (refusal) hits same trust note more efficiently |
| F5.7 | Heist briefing reversal | Strong but doubles narrative complexity; #7 covers the framing arc |
| F5.8 | "One more thing" shop-owner view | Requires building shop-owner UI in 24h |
| F6.1 | 30-second elevator quote loop | #6 backup video covers the looping/recap use case |
| F6.3 | Mike on FaceTime from a real driveway | High-variance staging risk; bandwidth/audio brittle |
| F6.4 | Quote-page-first inversion | Loses the build-up tension that makes the hero flow land |
| F6.5 | Mrs. Chen customer protagonist | Reframes the pitch — same scope-overrun concern as F3.2 |
| F6.6 | Visible planted failure recovery | Hard to land convincingly; #2 (refusal) is the cleaner trust signal |
| F6.7 | 50 incumbents slide | Eats demo time; #7 delivers competitive framing in 8 words |
| F6.8 | No live demo / three posters on the wall | Loses the hackathon-stage energy |
