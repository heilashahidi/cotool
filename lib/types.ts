// Discriminated union: every AI message renders one of exactly three states.
// Adding a hypothetical fourth state forces a TypeScript exhaustiveness error
// in the CitationMessage switch — by design.

export type CitationState =
  | {
      state: "grounded-crop";
      answer: string;
      cropUrl: string;
      manual: string;
      page: number;
    }
  | {
      state: "grounded-text";
      answer: string;
      excerpt: string;
      manual: string;
      page: number;
    }
  | {
      state: "refused";
      onEscalate?: () => void;
    };

export const REFUSAL_TEXT =
  "I don't have a grounded answer for that in the current manuals. Want me to escalate to a senior tech?";
