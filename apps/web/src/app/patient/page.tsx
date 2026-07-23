"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardLabel } from "@/components/ui/card";
import { StatusTimeline } from "@/components/ui/status-timeline";
import { deliveryQueue } from "@/lib/mock-data";

export default function PatientApp() {
  const [etaMin, setEtaMin] = useState(8);
  const [destination, setDestination] = useState("Home — Bandra West");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(destination);

  function saveDestination() {
    setDestination(draft);
    setEtaMin((m) => m + 6);
    setEditing(false);
  }

  return (
    <div className="mx-auto max-w-md px-6 py-10">
      <p className="mb-1 text-[0.7rem] uppercase tracking-wide text-muted">
        Track
      </p>
      <h1 className="mb-6 font-[family-name:var(--font-display)] text-2xl font-semibold">
        Your medication is on the way
      </h1>

      <div
        className="mb-4 h-[160px] rounded-2xl border border-hairline bg-surface-tint"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, var(--hairline) 0 1px, transparent 1px 26px), repeating-linear-gradient(90deg, var(--hairline) 0 1px, transparent 1px 26px)",
        }}
      >
        <svg viewBox="0 0 260 160" className="h-full w-full">
          <path
            d="M30,130 C90,70 150,120 220,40"
            fill="none"
            stroke="var(--brand)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="30" cy="130" r="6" fill="var(--muted)" />
          <circle cx="220" cy="40" r="6" fill="var(--brand)" />
          <circle
            cx="150"
            cy="88"
            r="7"
            fill="var(--brand)"
            stroke="var(--surface)"
            strokeWidth="2"
          />
        </svg>
      </div>

      <Card className="mb-3">
        <div className="flex items-baseline justify-between">
          <div>
            <div className="mb-1 text-[0.75rem] text-muted">
              Delivery arriving
            </div>
            <div className="font-[family-name:var(--font-display)] text-2xl font-semibold">
              {etaMin} min
            </div>
          </div>
          <div className="text-right text-[0.75rem] text-muted">
            You: ~11 min away
            <br />
            <span className="font-semibold text-verified-text">
              On track to beat you home
            </span>
          </div>
        </div>
      </Card>

      <Card className="mb-3">
        <CardLabel>Destination</CardLabel>
        {!editing ? (
          <div className="flex items-center justify-between">
            <span className="text-sm">{destination}</span>
            <Button onClick={() => setEditing(true)}>Update</Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="flex-1 rounded-md border border-hairline bg-surface-2 px-2.5 py-2 text-[0.8rem]"
            />
            <Button variant="primary" onClick={saveDestination}>
              Save
            </Button>
          </div>
        )}
      </Card>

      <div className="mb-2 mt-6">
        <StatusTimeline
          steps={[
            { label: "Booked", state: "done" },
            { label: "Prescribed", state: "done" },
            { label: "Dispatched", state: "active" },
            { label: "Delivered", state: "pending" },
          ]}
        />
      </div>

      <div className="mt-8">
        <CardLabel>Delivery agent view — same order, queued</CardLabel>
        {deliveryQueue.map((o) => (
          <div
            key={o.id}
            className="mb-2.5 rounded-xl border border-hairline p-3"
          >
            <div className="mb-1 flex items-center justify-between">
              <b className="text-[0.85rem]">{o.patient}</b>
              <span className="font-[family-name:var(--font-mono)] text-[0.7rem] text-muted">
                {o.id}
              </span>
            </div>
            <div className="text-[0.78rem] text-ink-2">{o.route}</div>
            {o.flags.length > 0 && (
              <div className="mt-1.5 flex gap-1.5">
                {o.flags.includes("cold") && (
                  <span className="rounded-md bg-brand-tint px-1.5 py-0.5 text-[0.65rem] font-semibold text-brand-strong">
                    ❄ Cold-chain
                  </span>
                )}
                {o.flags.includes("controlled") && (
                  <span className="rounded-md bg-warn-tint px-1.5 py-0.5 text-[0.65rem] font-semibold text-warn-text">
                    🔒 Controlled — ID check
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Button className="text-center text-[0.7rem]">No one home</Button>
          <Button className="text-center text-[0.7rem]">Redirect</Button>
          <Button className="text-center text-[0.7rem]">
            Hold at pharmacy
          </Button>
        </div>
      </div>
    </div>
  );
}
