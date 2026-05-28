import { CitationMessage } from "@/components/CitationMessage";
import { ManualHeader } from "@/components/ManualHeader";
import { getChunkMeta, getCropForChunk } from "@/lib/citations";

// Dev-only visual smoke surface for the citation contract.
// Open in a browser (and on a phone via local network IP) to verify
// all three CitationMessage states render correctly. NOT shipped in
// production; the citation states show up in the real chat at /.

export default function CitationStatesDevPage() {
  const faultTreeMeta = getChunkMeta("carrier-24abc6-fault-tree-cap")!;
  const faultTreeCrop = getCropForChunk("carrier-24abc6-fault-tree-cap")!;
  const partsTableMeta = getChunkMeta("carrier-24abc6-parts-table-cap")!;
  const partsTableCrop = getCropForChunk("carrier-24abc6-parts-table-cap")!;

  return (
    <div className="min-h-screen pb-12">
      <ManualHeader />

      <div className="border-b border-amber-300 bg-amber-100 px-4 py-2 text-xs text-amber-900">
        <strong>Dev-only.</strong> Visual smoke route — not shipped in
        production. Verifies every CitationMessage state renders.
      </div>

      <div className="space-y-6 px-4 py-4">
        <Section label="State 1 · grounded-crop (hero diagnosis beat)">
          <CitationMessage
            state="grounded-crop"
            answer="Top hypothesis: failed start capacitor. Buzz + non-spinning fan on a 24ABC6 is the classic signature — the capacitor passes voltage but can't deliver the spike to start the motor. Inspect for bulging on the top vent."
            cropUrl={faultTreeCrop}
            manual={faultTreeMeta.manual}
            page={faultTreeMeta.page}
          />
        </Section>

        <Section label="State 1 again · grounded-crop (part recommendation beat)">
          <CitationMessage
            state="grounded-crop"
            answer="Replacement part: HC93BA011 — 35/5 µF dual-run capacitor. $42.18 list, 0.5 hr labor. In stock at Ferguson, Johnstone, and RE Michel."
            cropUrl={partsTableCrop}
            manual={partsTableMeta.manual}
            page={partsTableMeta.page}
          />
        </Section>

        <Section label="State 2 · grounded-text (in-corpus, no pre-rendered crop)">
          <CitationMessage
            state="grounded-text"
            answer="On Trane XR15 units, low-side pressure switch failures present similarly — buzz at startup followed by no compressor engagement. Check the pressure switch before the capacitor."
            excerpt="When a Trane XR15 condenser reports a low-pressure lockout (P-2 fault code) without a refrigerant leak detected, the most common root cause is a failed pressure switch on the suction line. Replace before suspecting the compressor."
            manual="Trane XR15 service guide"
            page={89}
          />
        </Section>

        <Section label="State 3 · refused (below confidence threshold or off-manual)">
          {/*
            onEscalate omitted intentionally — dev preview is a server component
            and can't pass function props. The real escalate handler is wired
            in components/Chat.tsx (a client component).
          */}
          <CitationMessage state="refused" />
        </Section>
      </div>
    </div>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </h2>
      <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
        {children}
      </div>
    </section>
  );
}
