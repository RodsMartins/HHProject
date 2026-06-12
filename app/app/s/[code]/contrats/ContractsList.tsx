"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { NavFooter } from "@/components/student/Shell";

type C = {
  id: string;
  variant: "emotions" | "pensees";
  first: string;
  taches: string;
  valeurs: string;
  createdAt: string;
};

function Phrase({ c }: { c: C }) {
  if (c.variant === "pensees") {
    return (
      <p className="text-[15px] leading-relaxed text-slate-800 italic">
        « J&apos;accueille la pensée «&nbsp;
        <strong className="not-italic text-[var(--primary)]">{c.first}</strong>&nbsp;», sans la laisser décider à ma place, afin de pouvoir{" "}
        <strong className="not-italic text-[var(--primary)]">{c.taches}</strong> et ainsi tendre vers{" "}
        <strong className="not-italic text-[var(--primary)]">{c.valeurs}</strong>. »
      </p>
    );
  }
  return (
    <p className="text-[15px] leading-relaxed text-slate-800 italic">
      « J&apos;accepte de ressentir{" "}
      <strong className="not-italic text-[var(--primary)]">{c.first}</strong> afin de pouvoir{" "}
      <strong className="not-italic text-[var(--primary)]">{c.taches}</strong> et ainsi tendre vers{" "}
      <strong className="not-italic text-[var(--primary)]">{c.valeurs}</strong>. »
    </p>
  );
}

export function ContractsList({
  code,
  active,
  archived,
}: {
  code: string;
  active: C[];
  archived: C[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  const archive = async (id: string) => {
    setBusy(id);
    try {
      await fetch(`/s/${code}/api/archive-contract`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <div className="mt-6 space-y-4">
        <div className="text-sm font-medium text-slate-700">Actifs ({active.length}/3)</div>
        {active.length === 0 && (
          <p className="text-sm text-slate-500">Aucun contrat actif.</p>
        )}
        {active.map((c) => (
          <div key={c.id} className="rounded-2xl border border-[var(--accent)]/30 bg-gradient-to-br from-amber-50 to-white p-4">
            <Phrase c={c} />
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                {new Date(c.createdAt).toLocaleDateString("fr-CH", { day: "numeric", month: "long" })}
              </span>
              <button
                type="button"
                onClick={() => archive(c.id)}
                disabled={busy === c.id}
                className="text-xs text-slate-500 hover:text-red-600 disabled:opacity-50"
              >
                {busy === c.id ? "…" : "Archiver"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {archived.length > 0 && (
        <div className="mt-8 space-y-4">
          <div className="text-sm font-medium text-slate-500">Archivés ({archived.length})</div>
          {archived.map((c) => (
            <div key={c.id} className="rounded-2xl border border-[var(--border)] bg-slate-50 p-4 opacity-75">
              <Phrase c={c} />
              <div className="mt-2 text-xs text-slate-400">
                {new Date(c.createdAt).toLocaleDateString("fr-CH", { day: "numeric", month: "long" })}
              </div>
            </div>
          ))}
        </div>
      )}

      <NavFooter>
        <Link
          href={`/s/${code}/accueil`}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-white border border-[var(--border)] px-5 text-base font-medium text-slate-800 hover:bg-slate-50"
        >
          Retour à l&apos;accueil
        </Link>
      </NavFooter>
    </>
  );
}
