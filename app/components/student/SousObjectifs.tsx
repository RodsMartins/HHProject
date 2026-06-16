"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { Shell, Heading, Body, NavFooter } from "./Shell";
import { Button } from "./Button";

type Sub = { id: string; text: string; durationValue: number | null; durationUnit: string | null; score: number };

const UNITS = ["jours", "heures", "minutes"];

export function SousObjectifs({
  code,
  objective,
  items,
  onboarding,
}: {
  code: string;
  objective: string | null;
  items: Sub[];
  onboarding: boolean;
}) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [val, setVal] = useState("");
  const [unit, setUnit] = useState("jours");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, number>>({});

  const post = (b: Record<string, unknown>) =>
    fetch(`/s/${code}/api/sous-objectif`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(b),
    });

  const add = async () => {
    if (!text.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      const res = await post({
        action: "add",
        text,
        durationValue: val ? Number(val) : undefined,
        durationUnit: unit,
      });
      if (!res.ok) throw new Error("Échec de l'ajout.");
      setText("");
      setVal("");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  };

  const setScore = (id: string, score: number) => {
    setScores((s) => ({ ...s, [id]: score }));
    post({ action: "score", id, score }).catch(() => {});
  };

  const remove = async (id: string) => {
    await post({ action: "delete", id }).catch(() => {});
    router.refresh();
  };

  const finish = async () => {
    setBusy(true);
    try {
      await post({ action: "done" }).catch(() => {});
      router.push(`/s/${code}/profil`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Shell>
      <Heading>{onboarding ? "Tes sous-objectifs" : "Mes sous-objectifs"}</Heading>
      <Body>
        {onboarding
          ? "Découpe ton objectif en étapes concrètes. Pour chacune, estime une durée. Tu pourras suivre ta progression depuis ton accueil."
          : "Suis ta progression : note de 0 (pas commencé) à 10 (atteint) où tu en es pour chaque étape."}
      </Body>

      {objective && (
        <div className="mt-4 rounded-2xl border border-[var(--accent)]/30 bg-gradient-to-br from-amber-50 to-white p-4">
          <div className="text-xs uppercase tracking-wide text-[var(--accent)] mb-1">Mon objectif</div>
          <p className="text-[15px] leading-relaxed text-slate-800 whitespace-pre-line">{objective}</p>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {items.map((it) => {
          const score = scores[it.id] ?? it.score;
          return (
            <div key={it.id} className="rounded-2xl border border-[var(--border)] bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[15px] text-slate-900">{it.text}</div>
                  {it.durationValue && it.durationUnit && (
                    <div className="text-xs text-slate-500 mt-0.5">≈ {it.durationValue} {it.durationUnit}</div>
                  )}
                </div>
                <button type="button" onClick={() => remove(it.id)} className="text-xs text-slate-400 hover:text-red-600 flex-shrink-0">
                  Supprimer
                </button>
              </div>
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                  <span>Pas commencé</span>
                  <span>{score === 10 ? "✓ Atteint" : `${score}/10`}</span>
                </div>
                <div className="grid grid-cols-11 gap-1">
                  {Array.from({ length: 11 }, (_, n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setScore(it.id, n)}
                      className={`h-9 rounded-md border text-xs font-medium transition ${
                        score === n
                          ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                          : "border-[var(--border)] bg-white text-slate-600 hover:border-[var(--primary)]"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
        {items.length === 0 && (
          <p className="text-sm text-slate-500">Aucun sous-objectif pour l&apos;instant. Ajoute-en ci-dessous.</p>
        )}
      </div>

      {/* Ajouter un sous-objectif */}
      <div className="mt-5 rounded-2xl border border-[var(--border)] bg-white p-4 space-y-3">
        <div className="text-sm font-medium text-slate-700">Ajouter un sous-objectif</div>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ex : réviser le chapitre 3"
          className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-[15px] outline-none focus:border-[var(--primary)]"
        />
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Durée estimée :</span>
          <input
            type="number"
            min={1}
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder="ex : 3"
            className="w-20 rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)]"
          />
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <Button variant="secondary" onClick={add} disabled={busy || !text.trim()}>
          {busy ? "…" : "Ajouter"}
        </Button>
      </div>

      <NavFooter>
        {onboarding ? (
          <Button onClick={finish} disabled={busy}>
            Continuer
          </Button>
        ) : (
          <Link
            href={`/s/${code}/accueil`}
            className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-base font-medium text-white hover:bg-[var(--primary-hover)]"
          >
            Retour à l&apos;accueil
          </Link>
        )}
      </NavFooter>
    </Shell>
  );
}
