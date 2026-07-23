"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardLabel } from "@/components/ui/card";
import { OverridePrompt } from "@/components/ui/override-prompt";
import { patientHistory, rankedDoctors } from "@/lib/mock-data";

type Stage = "idle" | "analyzing" | "suggested";

type AuditEntry = { time: string; text: string };

export default function AttenderConsole() {
  const [symptoms, setSymptoms] = useState(
    "Chest tightness for two days, gets worse when she climbs stairs. No fever. Says it's not sharp, more like pressure.",
  );
  const [stage, setStage] = useState<Stage>("idle");
  const [specialty, setSpecialty] = useState("Cardiology");
  const [confirmed, setConfirmed] = useState(false);
  const [bookedDoctor, setBookedDoctor] = useState<string | null>(null);
  const [audit, setAudit] = useState<AuditEntry[]>([]);

  function runTriage() {
    setStage("analyzing");
    window.setTimeout(() => {
      setStage("suggested");
      log("AI triage produced: Urgent · Cardiology · confidence 0.82");
    }, 900);
  }

  function log(text: string) {
    setAudit((a) => [
      { time: new Date().toLocaleTimeString([], { hour12: false }), text },
      ...a,
    ]);
  }

  function handleOverride(choice: string, reason: string, note: string) {
    setSpecialty(choice);
    setConfirmed(true);
    log(
      `Attender overrode specialty → ${choice} (reason: ${reason}${note ? `, note: "${note}"` : ""})`,
    );
  }

  function confirmSuggestion() {
    setConfirmed(true);
    log(`Attender confirmed AI specialty suggestion (${specialty})`);
  }

  function book(doctor: string) {
    setBookedDoctor(doctor);
    log(`Booked ${doctor} — confirmation sent to patient and doctor`);
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <p className="mb-1 text-[0.7rem] uppercase tracking-wide text-muted">
        attender.amedz.app
      </p>
      <h1 className="mb-6 font-[family-name:var(--font-display)] text-2xl font-semibold">
        Call with {patientHistory.name}
      </h1>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[230px_1fr_260px]">
        {/* left: identity */}
        <Card>
          <CardLabel>Patient</CardLabel>
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-brand-tint text-[0.85rem] font-bold text-brand-strong">
              MI
            </div>
            <div>
              <div className="text-[0.9rem] font-semibold">
                {patientHistory.name}
              </div>
              <div className="text-[0.75rem] text-muted">
                {patientHistory.phone} · {patientHistory.age}F
              </div>
            </div>
          </div>
          <div className="mb-5 flex items-center gap-1.5 text-[0.7rem] text-verified-text">
            <span className="h-1.5 w-1.5 rounded-full bg-verified" />
            Record-share consent active
          </div>
          <CardLabel>History flags</CardLabel>
          <ul className="flex flex-col gap-2.5 text-[0.8125rem]">
            <li>
              <b className="mb-0.5 block text-[0.7rem] font-semibold uppercase text-muted">
                Allergies
              </b>
              {patientHistory.allergies.join(", ")}
            </li>
            <li>
              <b className="mb-0.5 block text-[0.7rem] font-semibold uppercase text-muted">
                Chronic
              </b>
              {patientHistory.chronic}
            </li>
            <li>
              <b className="mb-0.5 block text-[0.7rem] font-semibold uppercase text-muted">
                Last visit
              </b>
              {patientHistory.lastVisit}
            </li>
          </ul>
        </Card>

        {/* center: symptom intake + AI */}
        <Card>
          <CardLabel>Symptom intake</CardLabel>
          <textarea
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            rows={3}
            className="mb-3 w-full rounded-lg border border-hairline bg-surface-2 p-3 text-sm text-ink-2"
          />
          <div className="mb-4 flex flex-wrap gap-1.5">
            {["chest tightness", "exertional", "2 days", "no fever"].map(
              (c) => (
                <span
                  key={c}
                  className="rounded-full border border-hairline bg-surface-tint px-2.5 py-1 text-[0.7rem] text-ink-2"
                >
                  {c}
                </span>
              ),
            )}
          </div>

          {stage === "idle" && (
            <Button variant="primary" onClick={runTriage}>
              Run AI triage
            </Button>
          )}

          {stage === "analyzing" && (
            <div className="rounded-2xl border-[1.5px] border-dashed border-ai bg-ai-tint px-4.5 py-4 text-sm text-ai-text">
              Analyzing symptoms against clinical knowledge base…
            </div>
          )}

          {stage === "suggested" && (
            <div className="rounded-2xl border-[1.5px] border-dashed border-ai bg-ai-tint px-4.5 py-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[0.85rem] font-semibold text-ai-text">
                  <span className="h-1.5 w-1.5 rounded-full bg-ai" />
                  AI suggestion
                </div>
                <div className="font-[family-name:var(--font-mono)] text-[0.7rem] text-ai-text">
                  confidence 0.82
                </div>
              </div>

              <div className="mb-3 flex gap-2">
                <Badge variant="urgent" />
                {confirmed ? (
                  <Badge variant="verified">{specialty}</Badge>
                ) : (
                  <Badge variant="ai">{specialty}</Badge>
                )}
              </div>

              {rankedDoctors.map((d, i) => (
                <div
                  key={d.name}
                  className="flex items-center justify-between gap-2.5 border-t border-border py-2 text-[0.8125rem] first:border-t-0"
                >
                  <div>
                    <span className="mr-2 inline-block w-4 font-[family-name:var(--font-mono)] text-[0.7rem] text-muted">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-semibold">{d.name}</span>
                    <div className="ml-6 text-[0.7rem] text-ink-2">
                      {d.specialty} · {d.tags} · {d.etaMin} min away
                    </div>
                  </div>
                  {bookedDoctor ? (
                    bookedDoctor === d.name && (
                      <Badge variant="verified">Booked</Badge>
                    )
                  ) : (
                    <Button onClick={() => book(d.name)}>Select</Button>
                  )}
                </div>
              ))}

              {!confirmed && !bookedDoctor && (
                <div className="mt-3 space-y-2">
                  <button
                    onClick={confirmSuggestion}
                    className="text-[0.75rem] font-semibold text-brand"
                  >
                    Confirm AI suggestion
                  </button>
                  <OverridePrompt
                    label="or override specialty to:"
                    options={["Pulmonology", "General Physician", "Cardiology"]}
                    reasons={[
                      "Patient history indicates otherwise",
                      "Local clinical judgment",
                      "Patient preference",
                    ]}
                    onConfirm={handleOverride}
                  />
                </div>
              )}

              {bookedDoctor && (
                <div className="mt-3 rounded-lg bg-verified-tint px-3 py-2 text-[0.8rem] text-verified-text">
                  Booking confirmed. Patient record and symptom summary are
                  being pushed to {bookedDoctor}&apos;s dashboard.
                </div>
              )}
            </div>
          )}
        </Card>

        {/* right: verified record */}
        <Card>
          <CardLabel>Patient record (verified)</CardLabel>
          <ul className="flex flex-col gap-2.5 text-[0.8125rem]">
            <li>
              <b className="mb-0.5 block text-[0.7rem] font-semibold uppercase text-muted">
                Conditions
              </b>
              {patientHistory.conditions}
            </li>
            <li>
              <b className="mb-0.5 block text-[0.7rem] font-semibold uppercase text-muted">
                Medications
              </b>
              {patientHistory.medications}
            </li>
            <li>
              <b className="mb-0.5 block text-[0.7rem] font-semibold uppercase text-muted">
                Insurance
              </b>
              {patientHistory.insurance}
            </li>
            <li>
              <b className="mb-0.5 block text-[0.7rem] font-semibold uppercase text-muted">
                Preferred language
              </b>
              {patientHistory.language}
            </li>
          </ul>
        </Card>
      </div>

      {audit.length > 0 && (
        <div className="mt-6">
          <CardLabel>Audit trail — every AI output and override, logged</CardLabel>
          <ul className="space-y-1.5 font-[family-name:var(--font-mono)] text-[0.75rem] text-ink-2">
            {audit.map((e, i) => (
              <li key={i}>
                <span className="text-muted">{e.time}</span> — {e.text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
