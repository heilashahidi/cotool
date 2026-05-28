"use client";

import type { CitationState } from "@/lib/types";
import { REFUSAL_TEXT } from "@/lib/types";

// Choke point for every AI message in the diagnostic chat.
// State is mandatory and exhaustive — there is no rendering path
// that produces an answer without a citation or a refusal block.
export function CitationMessage(props: CitationState) {
  switch (props.state) {
    case "grounded-crop":
      return (
        <article className="space-y-2">
          <p className="text-sm leading-relaxed text-slate-900">{props.answer}</p>
          <figure className="animate-citation-zoom overflow-hidden rounded-lg border border-dashed border-amber-400 bg-white">
            <img
              src={props.cropUrl}
              alt={`Excerpt from ${props.manual}, page ${props.page}`}
              className="block w-full"
            />
          </figure>
          <CitationCaption manual={props.manual} page={props.page} />
        </article>
      );

    case "grounded-text":
      return (
        <article className="space-y-2">
          <p className="text-sm leading-relaxed text-slate-900">{props.answer}</p>
          <blockquote className="rounded-lg border-l-4 border-amber-400 bg-manual-bg px-3 py-2 text-sm leading-relaxed text-slate-800">
            {props.excerpt}
          </blockquote>
          <CitationCaption manual={props.manual} page={props.page} />
        </article>
      );

    case "refused":
      return (
        <article className="rounded-lg bg-slate-200 px-3 py-3 text-sm text-slate-800">
          <p className="leading-relaxed">{REFUSAL_TEXT}</p>
          <button
            type="button"
            onClick={props.onEscalate}
            className="mt-3 w-full rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 active:bg-slate-700"
          >
            Escalate to senior tech
          </button>
        </article>
      );

    default:
      // Exhaustiveness check — TS errors if a new union variant lands without a case
      return assertNever(props);
  }
}

function CitationCaption({ manual, page }: { manual: string; page: number }) {
  return (
    <p className="text-xs uppercase tracking-wide text-slate-500">
      {manual} · p.{page}
    </p>
  );
}

function assertNever(value: never): never {
  throw new Error(`Unhandled citation state: ${JSON.stringify(value)}`);
}
