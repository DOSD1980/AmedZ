import Link from "next/link";
import { Card, CardLabel } from "@/components/ui/card";

const apps = [
  {
    href: "/attender",
    name: "Attender Console",
    desc: "Identify the patient, run AI triage on a live call, and book the right doctor — with every AI suggestion one click from being overridden.",
  },
  {
    href: "/doctor",
    name: "Doctor Dashboard",
    desc: "AI-suggested summary and verified record side by side, plus a hard-stop e-prescription flow for allergy/interaction conflicts.",
  },
  {
    href: "/patient",
    name: "Patient App",
    desc: "Live medication delivery tracking, reconciled against your travel time home, with a real 'update my destination' action.",
  },
  {
    href: "/admin",
    name: "Admin Analytics",
    desc: "The platform's success metrics — time to appointment, AI-acceptance rate, on-time delivery, satisfaction — as real dashboards.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <p className="mb-3 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-brand">
        AI-assisted patient care &amp; medication delivery
      </p>
      <h1 className="mb-4 max-w-[18ch] font-[family-name:var(--font-display)] text-4xl font-semibold leading-tight text-balance">
        AmedZ
      </h1>
      <p className="mb-12 max-w-[60ch] text-[1.0625rem] text-ink-2">
        Four working screens from the same design system: the attender who
        books the visit, the doctor who runs it, the patient who receives the
        medication, and the ops team watching it all work.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {apps.map((a) => (
          <Link key={a.href} href={a.href}>
            <Card className="h-full transition-colors hover:border-brand">
              <CardLabel>{a.name}</CardLabel>
              <p className="text-sm text-ink-2">{a.desc}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
