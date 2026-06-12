"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Shell, Heading, Body, NavFooter } from "./Shell";

export function WelcomeBack({ code, objective }: { code: string; objective: string | null }) {
  const router = useRouter();
  const [value, setValue] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const go = async () => {
    setBusy(true);
    try {
      if (objective && value) {
        await fetch(`/s/${code}/api/objective-checkin`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ value }),
        }).catch(() => {});
      }
      router.push(`/s/${code}/accueil`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <div className="pt-10">
        <Heading>Content de te revoir 🌱</Heading>
        <Body>
          Bravo de continuer ta progression — chaque séance compte. On te souhaite une bonne séance de travail.
        </Body>
      </div>

      {objective && (
        <>
          <div className="mt-6 rounded-2xl border border-[var(--accent)]/30 bg-gradient-to-br from-amber-50 to-white p-4">
            <div className="text-xs uppercase tracking-wide text-[var(--accent)] mb-1">Ton objectif</div>
            <p className="text-[15px] leading-relaxed text-slate-800 whitespace-pre-line">{objective}</p>
          </div>

          <div className="mt-6">
            <p className="text-[15px] text-slate-800 mb-1">
              Où te situes-tu aujourd&apos;hui par rapport à cet objectif ?
            </p>
            <p className="text-xs text-slate-400 mb-3">1 = j&apos;en suis encore très loin · 10 = je l&apos;ai atteint</p>
            <div className="grid grid-cols-10 gap-1.5">
              {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setValue(n)}
                  className={`h-10 rounded-lg border text-sm font-medium transition ${
                    value === n
                      ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                      : "border-[var(--border)] bg-white text-slate-700 hover:border-[var(--primary)]"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      <NavFooter>
        <button
          type="button"
          onClick={go}
          disabled={busy || (!!objective && value === null)}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-base font-medium text-white hover:bg-[var(--primary-hover)] disabled:opacity-50"
        >
          {busy ? "…" : "Commencer ma séance"}
        </button>
      </NavFooter>
    </Shell>
  );
}
