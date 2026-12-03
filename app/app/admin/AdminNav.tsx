"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type Item = { href: string; label: string };
type Group = { label: string; items: Item[] };

const GROUPS: Group[] = [
  {
    label: "Suivi",
    items: [
      { href: "/admin/participants", label: "Participants" },
      { href: "/admin/activite", label: "Activité" },
      { href: "/admin/responses", label: "Réponses" },
      { href: "/admin/satisfaction", label: "Satisfaction" },
    ],
  },
  {
    label: "Contenu",
    items: [
      { href: "/admin/content", label: "Contenu" },
      { href: "/admin/audio", label: "Audios" },
    ],
  },
  {
    label: "Données",
    items: [
      { href: "/admin/export", label: "Export" },
      { href: "/admin/docs", label: "Docs" },
    ],
  },
];

const SINGLES: Item[] = [
  { href: "/admin/reminders", label: "Rappels" },
  { href: "/admin/admins", label: "Comptes" },
];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + "/");
}

export function AdminNav({
  email,
  logoutAction,
}: {
  email: string;
  logoutAction: () => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() ?? "";

  return (
    <header className="border-b border-[var(--border)] bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="font-serif text-base sm:text-lg text-slate-900">
            Procrastination — Admin
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 text-sm text-slate-700">
            {GROUPS.map((group) => {
              const groupActive = group.items.some((i) => isActive(pathname, i.href));
              return (
                <div key={group.label} className="relative group">
                  <button
                    type="button"
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 hover:bg-slate-100 ${
                      groupActive ? "text-[var(--primary)] font-medium" : ""
                    }`}
                  >
                    {group.label}
                    <span className="text-[10px] leading-none opacity-60">▾</span>
                  </button>
                  {/* pt-2 keeps the hover bridge between button and panel */}
                  <div className="invisible absolute left-0 top-full z-20 pt-2 opacity-0 transition-opacity duration-100 group-hover:visible group-hover:opacity-100 focus-within:visible focus-within:opacity-100">
                    <div className="min-w-[190px] rounded-xl border border-[var(--border)] bg-white py-1 shadow-lg">
                      {group.items.map((i) => (
                        <Link
                          key={i.href}
                          href={i.href}
                          className={`block px-4 py-2 hover:bg-slate-50 ${
                            isActive(pathname, i.href)
                              ? "text-[var(--primary)] font-medium"
                              : "text-slate-700"
                          }`}
                        >
                          {i.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
            {SINGLES.map((i) => (
              <Link
                key={i.href}
                href={i.href}
                className={`rounded-lg px-3 py-1.5 hover:bg-slate-100 ${
                  isActive(pathname, i.href) ? "text-[var(--primary)] font-medium" : ""
                }`}
              >
                {i.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto hidden md:flex items-center gap-3 text-sm text-slate-500">
            <span className="truncate max-w-[180px]">{email}</span>
            <form action={logoutAction}>
              <button className="text-[var(--primary)] hover:underline">Déconnexion</button>
            </form>
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={open}
            className="ml-auto md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border)] text-slate-700"
          >
            <span className="text-lg leading-none">{open ? "✕" : "☰"}</span>
          </button>
        </div>

        {/* Mobile menu — flat, grouped by section headers */}
        {open && (
          <nav className="md:hidden mt-3 border-t border-[var(--border)] pt-3 flex flex-col">
            {GROUPS.map((group) => (
              <div key={group.label} className="mb-2">
                <div className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {group.label}
                </div>
                {group.items.map((i) => (
                  <Link
                    key={i.href}
                    href={i.href}
                    onClick={() => setOpen(false)}
                    className={`block py-2.5 text-[15px] hover:text-[var(--primary)] ${
                      isActive(pathname, i.href) ? "text-[var(--primary)] font-medium" : "text-slate-700"
                    }`}
                  >
                    {i.label}
                  </Link>
                ))}
              </div>
            ))}
            <div className="mb-2">
              <div className="px-1 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Réglages
              </div>
              {SINGLES.map((i) => (
                <Link
                  key={i.href}
                  href={i.href}
                  onClick={() => setOpen(false)}
                  className={`block py-2.5 text-[15px] hover:text-[var(--primary)] ${
                    isActive(pathname, i.href) ? "text-[var(--primary)] font-medium" : "text-slate-700"
                  }`}
                >
                  {i.label}
                </Link>
              ))}
            </div>
            <div className="mt-2 pt-3 border-t border-[var(--border)] flex items-center justify-between text-sm text-slate-500">
              <span className="truncate max-w-[200px]">{email}</span>
              <form action={logoutAction}>
                <button className="text-[var(--primary)] hover:underline">Déconnexion</button>
              </form>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
