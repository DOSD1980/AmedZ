"use client";

import { useState } from "react";
import { Button } from "./button";

export function OverridePrompt({
  label,
  options,
  reasons,
  onConfirm,
}: {
  label: string;
  options: string[];
  reasons: string[];
  onConfirm: (choice: string, reason: string, note: string) => void;
}) {
  const [choice, setChoice] = useState(options[0]);
  const [reason, setReason] = useState(reasons[0]);
  const [note, setNote] = useState("");

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2.5 text-sm text-ink-2">
      <span>{label}</span>
      <select
        value={choice}
        onChange={(e) => setChoice(e.target.value)}
        className="rounded-md border border-hairline bg-surface-2 px-2 py-1.5 text-[0.8rem] text-ink"
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <span>reason</span>
      <select
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        className="rounded-md border border-hairline bg-surface-2 px-2 py-1.5 text-[0.8rem] text-ink"
      >
        {reasons.map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>
      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="optional note"
        className="min-w-[160px] flex-1 rounded-md border border-hairline bg-surface-2 px-2 py-1.5 text-[0.8rem] text-ink"
      />
      <Button variant="primary" onClick={() => onConfirm(choice, reason, note)}>
        Confirm override
      </Button>
    </div>
  );
}
