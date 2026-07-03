"use client";
import Link from "next/link";
import { useState } from "react";

const LINKS: [string, string][] = [
  ["/admin/participants", "Participants"],
  ["/admin/activite", "Activité"],
  ["/admin/responses", "Réponses"],
  ["/admin/audio", "Audios"],
  ["/admin/content", "Contenu"],
  ["/admin/reminders", "Rappels"],
  ["/admin/export", "Export"],
  ["/admin/satisfaction", "Satisfaction"],
  ["/admin/admins", "Comptes"],
];

export function AdminNav({
  email,
  logoutAction,
}: {
  email: string;
  logoutAction: () => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="border-b border-[var(--border)] bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="font-serif text-base sm:text-lg text-slate-900">
            Procrastination — Admin
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-4 text-sm text-slate-700">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} className="hover:text-[var(--primary)]">
                {label}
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

        {/* Mobile menu */}
        {open && (
          <nav className="md:hidden mt-3 border-t border-[var(--border)] pt-3 flex flex-col">
            {LINKS.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="py-2.5 text-[15px] text-slate-700 hover:text-[var(--primary)]"
              >
                {label}
              </Link>
            ))}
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
