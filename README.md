# CoTool

> AI copilot for HVAC field techs. Photo a unit, get instant diagnostics, generate a customer quote — all from your phone.

Built in 24 hours at [Hackathon Name].

---

## What it does

A second-year HVAC apprentice walks up to a broken AC unit. Without calling their supervisor, they:

1. **Photo the nameplate.** The app extracts make, model, age, refrigerant type, and known failure modes for that exact unit.
2. **Voice-describe the symptom.** The AI returns ranked diagnostic hypotheses grounded in real service manuals, then walks them through troubleshooting one question at a time — like a senior tech over the shoulder.
3. **Generate a customer quote.** Parts + labor, sent to the homeowner by SMS in seconds.

The goal: turn a 30-minute callback-to-supervisor into a 90-second on-site decision.

---

## Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Database & storage:** Supabase (Postgres + Storage)
- **AI:** Anthropic Claude (vision + reasoning), OpenAI Whisper (voice)
- **SMS:** Twilio
- **Hosting:** Vercel

---

## Quickstart

### Prerequisites

- Node 20+
- A Supabase project
- API keys for Anthropic, OpenAI, and (optional) Twilio

### Install

```bash
git clone https://github.com/[you]/cotool.git
cd cotool
npm install
```

### Environment variables

Create a `.env.local` file in the project root:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://[project].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# AI
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...

# SMS (optional)
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_FROM_NUMBER=+1...

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Database setup

Run the migrations in `/supabase/migrations` against your Supabase project, or paste them into the Supabase SQL editor. Then seed the parts catalog:

```bash
npm run seed
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — but the real demo is on a phone. Use your local network IP or deploy to Vercel.

---

## Project structure

```
cotool/
├── app/                      # Next.js App Router
│   ├── page.tsx              # Landing / new job
│   ├── job/[id]/page.tsx     # Active job view
│   ├── quote/[id]/page.tsx   # Customer-facing quote
│   └── api/
│       ├── nameplate/        # Vision extraction
│       ├── chat/             # Diagnostic chat
│       ├── transcribe/       # Whisper
│       └── quote/            # Quote generation + SMS
├── components/               # UI components
├── lib/
│   ├── claude.ts             # Anthropic client + prompts
│   ├── supabase.ts           # DB client
│   └── manuals/              # Service manual content (.md)
├── data/
│   └── parts.csv             # Parts catalog
├── supabase/
│   └── migrations/           # SQL schema
└── docs/
    └── PRD.md                # Product requirements
```

---

## How it works

**Nameplate extraction.** The photo is uploaded to Supabase Storage, then sent to Claude with a vision prompt that returns strict JSON: make, model, serial, manufacture date, tonnage, refrigerant. We then look up the matching service manual from `/lib/manuals` and pull common failure modes.

**Diagnostic chat.** Each turn assembles a system prompt with: equipment info, relevant manual excerpts, the parts catalog, and a strict instruction to ask one question at a time and never invent part numbers. Voice input goes through Whisper first.

**Quote generation.** Once the tech accepts a diagnosis, Claude is given the parts catalog and asked to assemble a quote as structured JSON. We render that to a clean public page at `/quote/[id]` and (optionally) text the customer the URL via Twilio.

---

## Known limitations (hackathon edition)

- Knowledge base limited to 3 residential HVAC models (Carrier, Trane, Goodman)
- Single hardcoded user — no auth
- No actual payment processing
- Vision accuracy degrades on heavily faded or damaged nameplates

---

## Roadmap (post-hackathon)

- Wider equipment coverage (commercial RTUs, boilers, heat pumps)
- Multi-tech shop accounts with dispatch board
- Parts catalog integration with real distributor APIs (Ferguson, Johnstone)
- Auto-generated service reports for warranty/insurance claims
- Offline mode for basement / crawlspace work

---

## Acknowledgments

Built by [your name] at [hackathon name], May 2026. Service manual excerpts from Carrier, Trane, and Goodman public documentation. Inspired by every overworked apprentice who's ever had to call their boss from a customer's driveway.

## License

MIT