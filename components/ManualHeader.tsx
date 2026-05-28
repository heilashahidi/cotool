// Persistent header: surfaces which manual is loaded from t=0 of the demo,
// before any AI message exists. The trust signal lives in the corner
// of the screen the whole time, not just when the AI cites.
export function ManualHeader({
  manual = "Carrier 24ABC6 service manual",
}: {
  manual?: string;
}) {
  return (
    <header className="sticky top-0 z-10 border-b border-amber-300 bg-manual-bg/95 px-4 py-2 backdrop-blur">
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className="inline-block h-2 w-2 rounded-full bg-amber-500"
        />
        <p className="text-xs uppercase tracking-wide text-slate-700">
          Source loaded:{" "}
          <span className="font-semibold text-slate-900">{manual}</span>
        </p>
      </div>
    </header>
  );
}
