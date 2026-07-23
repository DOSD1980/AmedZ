"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardLabel } from "@/components/ui/card";
import { patientHistory } from "@/lib/mock-data";

export default function DoctorDashboard() {
  const [drug, setDrug] = useState("Amoxicillin 500mg");
  const [acknowledged, setAcknowledged] = useState(false);
  const [sent, setSent] = useState(false);

  const conflict =
    acknowledged === false &&
    drug.toLowerCase().includes("amoxicillin") &&
    patientHistory.allergies.some((a) => a.toLowerCase() === "penicillin");

  function changeDrug() {
    setDrug("Azithromycin 500mg");
    setAcknowledged(false);
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <p className="mb-1 text-[0.7rem] uppercase tracking-wide text-muted">
        Today, 4:40 PM
      </p>
      <h1 className="mb-6 font-[family-name:var(--font-display)] text-2xl font-semibold">
        Encounter — {patientHistory.name}
      </h1>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="border-dashed border-ai">
          <CardLabel className="text-ai-text">AI-suggested summary</CardLabel>
          <p className="mb-3 text-sm">
            Exertional chest tightness, 2 days, no fever — pattern consistent
            with stable angina; recommend ECG + lipid panel.
          </p>
          <Badge variant="ai">Confidence 0.82</Badge>
        </Card>
        <Card>
          <CardLabel>Verified patient record</CardLabel>
          <ul className="flex flex-col gap-2.5 text-[0.8125rem]">
            <li>
              <b className="mb-0.5 block text-[0.7rem] font-semibold uppercase text-muted">
                Allergies
              </b>
              Penicillin (documented 2021)
            </li>
            <li>
              <b className="mb-0.5 block text-[0.7rem] font-semibold uppercase text-muted">
                Chronic conditions
              </b>
              {patientHistory.chronic}
            </li>
            <li>
              <b className="mb-0.5 block text-[0.7rem] font-semibold uppercase text-muted">
                Current medication
              </b>
              {patientHistory.medications}
            </li>
          </ul>
        </Card>
      </div>

      <div className="mt-6">
        <CardLabel>E-prescription</CardLabel>
        <div className="mb-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <Field label="Drug" value={drug} onChange={setDrug} />
          <Field label="Dose" value="500mg" />
          <Field label="Frequency" value="TID" />
          <Field label="Duration" value="7 days" />
        </div>

        {conflict && (
          <div className="rounded-2xl border-[1.5px] border-crit bg-crit-tint px-4.5 py-4">
            <div className="mb-1.5 flex items-center gap-2 text-[0.85rem] font-bold text-crit-text">
              ⛔ Interaction check — send blocked
            </div>
            <p className="mb-3 text-[0.825rem] text-ink-2">
              {drug} conflicts with a documented <b>penicillin allergy</b>{" "}
              (2021). This order cannot be auto-sent to pharmacy.
            </p>
            <div className="flex gap-2.5">
              <Button variant="critical" onClick={changeDrug}>
                Change drug
              </Button>
              <Button onClick={() => setAcknowledged(true)}>
                Acknowledge risk &amp; override
              </Button>
              <Button disabled>Send to pharmacy</Button>
            </div>
          </div>
        )}

        {!conflict && (
          <div className="flex items-center gap-3">
            <Button
              variant="primary"
              disabled={sent}
              onClick={() => setSent(true)}
            >
              {sent ? "Sent to pharmacy" : "Send to pharmacy"}
            </Button>
            {acknowledged && !sent && (
              <span className="text-[0.75rem] text-warn-text">
                Sending with acknowledged allergy override — logged to audit.
              </span>
            )}
            {sent && (
              <Badge variant="verified">Routed to MedPlus Pharmacy</Badge>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-[0.65rem] font-semibold uppercase tracking-wide text-muted">
        {label}
      </label>
      <input
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        readOnly={!onChange}
        className="w-full rounded-md border border-hairline bg-surface-2 px-2.5 py-2 text-[0.8rem] text-ink"
      />
    </div>
  );
}
