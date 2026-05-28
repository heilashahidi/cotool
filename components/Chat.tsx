"use client";

import { useState } from "react";
import { CitationMessage } from "@/components/CitationMessage";
import { ManualHeader } from "@/components/ManualHeader";
import type { CitationState } from "@/lib/types";
import type { ServerCitationState } from "@/app/api/chat/route";

type UserTurn = { role: "user"; text: string };
type AssistantTurn = { role: "assistant"; citation: CitationState };
type Turn = UserTurn | AssistantTurn;

// Minimal hackathon chat surface. Renders ManualHeader from t=0, sends
// the user's symptom to /api/chat, renders each AI response through
// CitationMessage. Voice input lives in the broader PRD's hours 5-9 block.
export function Chat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);

  async function send() {
    const text = input.trim();
    if (text === "" || pending) return;

    const nextUserTurn: UserTurn = { role: "user", text };
    const nextTurns = [...turns, nextUserTurn];
    setTurns(nextTurns);
    setInput("");
    setPending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          messages: nextTurns
            .filter((t): t is UserTurn => t.role === "user")
            .map((t) => ({ role: "user" as const, content: t.text })),
        }),
      });
      const server = (await res.json()) as ServerCitationState;
      const citation = serverToClient(server);
      setTurns((current) => [...current, { role: "assistant", citation }]);
    } catch (err) {
      // Network failure collapses to refused — the contract still holds.
      setTurns((current) => [
        ...current,
        { role: "assistant", citation: { state: "refused" } },
      ]);
    } finally {
      setPending(false);
    }
  }

  function serverToClient(s: ServerCitationState): CitationState {
    if (s.state === "refused") {
      return {
        state: "refused",
        onEscalate: () => {
          // Hackathon placeholder — log the escalation, swap to Twilio/SMS in a follow-up.
          console.info("Escalation requested by tech");
          alert("Senior tech notified (placeholder — wire SMS post-hackathon).");
        },
      };
    }
    return s;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <ManualHeader />

      <div className="flex-1 space-y-4 px-4 py-4">
        {turns.length === 0 && <Welcome />}
        {turns.map((turn, i) =>
          turn.role === "user" ? (
            <UserBubble key={i} text={turn.text} />
          ) : (
            <CitationMessage key={i} {...turn.citation} />
          )
        )}
        {pending && <Thinking />}
      </div>

      <Composer
        value={input}
        onChange={setInput}
        onSend={send}
        disabled={pending}
      />
    </div>
  );
}

function Welcome() {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-600">
      <p className="font-medium text-slate-900">CoTool ready.</p>
      <p className="mt-1">
        Describe the unit's symptom. Every diagnosis I give will be tied to
        the loaded service manual — or I'll refuse and escalate.
      </p>
    </div>
  );
}

function UserBubble({ text }: { text: string }) {
  return (
    <div className="ml-auto max-w-[85%] rounded-lg bg-slate-900 px-3 py-2 text-sm leading-relaxed text-white">
      {text}
    </div>
  );
}

function Thinking() {
  return (
    <div className="text-sm italic text-slate-500">
      Searching {`Carrier 24ABC6 service manual…`}
    </div>
  );
}

function Composer({
  value,
  onChange,
  onSend,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  disabled: boolean;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
      className="sticky bottom-0 border-t border-slate-200 bg-white px-3 py-3"
    >
      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Describe the symptom…"
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
          disabled={disabled}
        />
        <button
          type="submit"
          disabled={disabled || value.trim() === ""}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Ask
        </button>
      </div>
    </form>
  );
}
