import Link from "next/link";

const links = [
  { href: "/attender", label: "Attender Console" },
  { href: "/doctor", label: "Doctor Dashboard" },
  { href: "/patient", label: "Patient App" },
  { href: "/admin", label: "Admin Analytics" },
];

export function TopNav() {
  return (
    <header className="sticky top-0 z-20 border-b border-hairline bg-page/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-7 overflow-x-auto px-6 py-3.5">
        <Link
          href="/"
          className="whitespace-nowrap font-[family-name:var(--font-display)] text-[1.05rem] font-semibold"
        >
          Amed<span className="text-brand">Z</span>
        </Link>
        <ul className="flex gap-5">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="whitespace-nowrap text-[0.8125rem] uppercase tracking-wide text-ink-2 hover:text-brand"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
