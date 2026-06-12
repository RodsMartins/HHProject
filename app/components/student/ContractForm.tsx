"use client";
import { useState } from "react";

const MAX_CONTRACTS = 3;

type Variant = "emotions" | "pensees";

const CFG: Record<
  Variant,
  { label: string; placeholder: string; field: "emotions" | "pensee" }
> = {
  emotions: {
    label: "Les émotions que tu ressens à l'idée de travailler",
    placeholder: "ex: la peur, l'anxiété, le doute",
    field: "emotions",
  },
  pensees: {
    label: "Les pensées négatives qui apparaissent à l'idée de travailler",
    placeholder: "ex. : « je vais échouer », « je ne suis pas capable », « mon travail doit être parfait »",
    field: "pensee",
  },
};

function Sentence({
  variant,
  first,
  taches,
  valeurs,
}: {
  variant: Variant;
  first: string;
  taches: string;
  valeurs: string;
}) {
  const f = <strong className="not-italic text-[var(--primary)]">{first || (variant === "pensees" ? "{ta pensée négative}" : "{tes émotions}")}</strong>;
  const t = <strong className="not-italic text-[var(--primary)]">{taches || "{tes tâches}"}</strong>;
  const v = <strong className="not-italic text-[var(--primary)]">{valeurs || "{tes valeurs}"}</strong>;
  if (variant === "pensees") {
    return (
      <>« J&apos;accueille la pensée «&nbsp;{f}&nbsp;», sans la laisser décider à ma place, afin de pouvoir {t} et ainsi tendre vers {v}. »</>
    );
  }
  return (
    <>« J&apos;accepte de ressentir {f} afin de pouvoir {t} et ainsi tendre vers {v}. »</>
  );
}

export function ContractForm({
  code,
  currentCount,
  variant = "emotions",
  onSaved,
}: {
  code: string;
  currentCount: number;
  variant?: Variant;
  onSaved?: () => void;
}) {
  const cfg = CFG[variant];
  const [first, setFirst] = useState("");
  const [taches, setTaches] = useState("");
  const [valeurs, setValeurs] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const remaining = MAX_CONTRACTS - currentCount;
  const reached = currentCount >= MAX_CONTRACTS;

  const submit = async () => {
    setErr(null);
    if (!first.trim() || !taches.trim() || !valeurs.trim()) {
      setErr("Remplis les 3 champs.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/s/${code}/api/contract`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ variant, [cfg.field]: first, taches, valeurs }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? `HTTP ${res.status}`);
      }
      setDone(true);
      onSaved?.();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-2xl border border-[var(--success)]/40 bg-[var(--success)]/5 p-4">
        <p className="text-sm text-slate-700">
          ✓ Contrat enregistré. Il apparaît maintenant sur ta page d&apos;accueil.
        </p>
      </div>
    );
  }

  if (reached) {
    return (
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
        Tu as atteint le maximum de {MAX_CONTRACTS} contrats. Pour en créer un nouveau, archive d&apos;abord un contrat existant depuis la page d&apos;accueil.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
        Tu peux écrire au maximum {MAX_CONTRACTS} contrats.
        {currentCount === MAX_CONTRACTS - 1
          ? " ⚠️ Celui-ci sera ton dernier — réfléchis bien."
          : ` Il te restera ${remaining - 1} contrat${remaining - 1 > 1 ? "s" : ""} après celui-ci.`}
      </div>

      <div>
        <label className="block text-sm text-slate-700 mb-1">{cfg.label}</label>
        <input
          value={first}
          onChange={(e) => setFirst(e.target.value)}
          placeholder={cfg.placeholder}
          className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-[15px] outline-none focus:border-[var(--primary)]"
        />
      </div>

      <div>
        <label className="block text-sm text-slate-700 mb-1">Tes tâches</label>
        <input
          value={taches}
          onChange={(e) => setTaches(e.target.value)}
          placeholder={variant === "pensees" ? "ex. : réviser mon examen de stats, commencer mon travail écrit" : "ex: réussir mon examen de stats"}
          className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-[15px] outline-none focus:border-[var(--primary)]"
        />
      </div>

      <div>
        <label className="block text-sm text-slate-700 mb-1">Tes valeurs</label>
        <input
          value={valeurs}
          onChange={(e) => setValeurs(e.target.value)}
          placeholder="ex: l'indépendance, la persévérance"
          className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-[15px] outline-none focus:border-[var(--primary)]"
        />
      </div>

      <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] p-4 italic text-slate-700">
        <Sentence variant={variant} first={first} taches={taches} valeurs={valeurs} />
      </div>

      {err && <p className="text-sm text-red-600">{err}</p>}

      <button
        type="button"
        onClick={submit}
        disabled={busy}
        className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-base font-medium text-white hover:bg-[var(--primary-hover)] disabled:opacity-50"
      >
        {busy ? "Enregistrement…" : "Sceller mon contrat"}
      </button>
    </div>
  );
}

export function ContractCard({
  emotions,
  taches,
  valeurs,
  createdAt,
}: {
  emotions: string;
  taches: string;
  valeurs: string;
  createdAt: Date;
}) {
  return (
    <div className="rounded-2xl border border-[var(--accent)]/30 bg-gradient-to-br from-amber-50 to-white p-4">
      <div className="text-xs uppercase tracking-wide text-[var(--accent)] mb-2">Mon contrat actuel</div>
      <p className="text-[15px] leading-relaxed text-slate-800 italic">
        « J&apos;accepte de ressentir <strong className="not-italic text-[var(--primary)]">{emotions}</strong> afin de pouvoir <strong className="not-italic text-[var(--primary)]">{taches}</strong> et ainsi tendre vers <strong className="not-italic text-[var(--primary)]">{valeurs}</strong>. »
      </p>
      <div className="mt-2 text-xs text-slate-500">
        Scellé le {createdAt.toLocaleDateString("fr-CH", { day: "numeric", month: "long" })}
      </div>
    </div>
  );
}

export function ThoughtContractCard({
  pensee,
  taches,
  valeurs,
  createdAt,
}: {
  pensee: string;
  taches: string;
  valeurs: string;
  createdAt: Date;
}) {
  return (
    <div className="rounded-2xl border border-[var(--accent)]/30 bg-gradient-to-br from-amber-50 to-white p-4">
      <div className="text-xs uppercase tracking-wide text-[var(--accent)] mb-2">Mon contrat actuel</div>
      <p className="text-[15px] leading-relaxed text-slate-800 italic">
        « J&apos;accueille la pensée «&nbsp;<strong className="not-italic text-[var(--primary)]">{pensee}</strong>&nbsp;», sans la laisser décider à ma place, afin de pouvoir <strong className="not-italic text-[var(--primary)]">{taches}</strong> et ainsi tendre vers <strong className="not-italic text-[var(--primary)]">{valeurs}</strong>. »
      </p>
      <div className="mt-2 text-xs text-slate-500">
        Scellé le {createdAt.toLocaleDateString("fr-CH", { day: "numeric", month: "long" })}
      </div>
    </div>
  );
}
