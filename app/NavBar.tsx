"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Anchor } from "lucide-react";

const LINKS = [
  { href: "/", label: "Карта" },
  { href: "/alerts", label: "Тревоги" },
  { href: "/analytics", label: "Аналитика" },
];

export default function NavBar() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b border-border bg-panel/80 px-4 py-3 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-teal/15 p-2 text-teal">
          <Anchor className="h-5 w-5" />
        </div>
        <div>
          <div className="text-base font-bold tracking-wide">
            Fish<span className="text-teal">Motors</span>
          </div>
          <div className="text-[11px] text-muted">Мониторинг Каспия · Мангистау</div>
        </div>
      </div>
      <nav className="flex gap-1">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`btn rounded-md px-3 py-1.5 text-sm ${pathname === l.href ? "btn-active" : ""}`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
