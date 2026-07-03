"use client";
import { useMemo, useState } from "react";
import { ProgressBar } from "@/components/student/Shell";
import { Button } from "@/components/student/Button";
import { RadioList } from "@/components/student/RadioList";
import { LikertScale } from "@/components/student/LikertScale";
import { FreeTextBlock } from "@/components/student/FreeTextBlock";
import { fr } from "@/lib/typo";
import {
  SATISFACTION_TITLE,
  SATISFACTION_SITE_NAME,
  SATISFACTION_CONSIGNE,
  SATISFACTION_HONESTY_NOTE,
  SATISFACTION_COMMENT_NOTE,
  SATISFACTION_PRELIM,
  SATISFACTION_SECTIONS,
  REQUIRED_SCALE_KEYS,
  type ScaleKey,
  type TextKey,
  type SurveyBlock,
} from "@/content/satisfaction";
import { InvalidLink } from "./InvalidLink";

// Conteneur large : marges latérales réduites, pleine largeur jusqu'à 4xl.
const WIDTH = "mx-auto w-full max-w-3xl lg:max-w-4xl px-3 sm:px-6";

function CommentToggle({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const show = open || value.trim().length > 0;
  if (!show) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3 py-1 text-xs text-slate-500 transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
      >
        <span aria-hidden>💬</span> Ajouter un commentaire
      </button>
    );
  }
  return (
    <div className="mt-3">
      <p className="mb-1 text-xs text-slate-500">Commentaire (facultatif)</p>
      <FreeTextBlock rows={2} value={value} onChange={onChange} placeholder="Ton commentaire…" />
    </div>
  );
}

export function SatisfactionForm({ token }: { token: string }) {
  const [idx, setIdx] = useState(0);
  const [scales, setScales] = useState<Partial<Record<ScaleKey, number>>>({});
  const [texts, setTexts] = useState<Partial<Record<TextKey, string>>>({});
  const [comments, setComments] = useState<Partial<Record<ScaleKey, string>>>({});
  const [usedSimilar, setUsedSimilar] = useState<"oui" | "non" | undefined>(undefined);
  const [prelimFunctions, setPrelimFunctions] = useState("");
  const [prelimHelped, setPrelimHelped] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [done, setDone] = useState(false);
  const [invalid, setInvalid] = useState(false);

  // Page 0 = intro + question préliminaire, puis une page par section.
  const pageCount = SATISFACTION_SECTIONS.length + 1;
  const section = idx > 0 ? SATISFACTION_SECTIONS[idx - 1] : null;
  const lastPage = idx === pageCount - 1;

  const missingOnPage = useMemo(() => {
    if (idx === 0) return usedSimilar ? [] : ["prelim"];
    const s = SATISFACTION_SECTIONS[idx - 1];
    return s.blocks
      .filter((b) => b.kind !== "text" && scales[b.key as ScaleKey] == null)
      .map((b) => b.key as string);
  }, [idx, usedSimilar, scales]);

  const setScale = (key: ScaleKey, v: number) => setScales((s) => ({ ...s, [key]: v }));
  const setText = (key: TextKey, v: string) => setTexts((t) => ({ ...t, [key]: v }));
  const setComment = (key: ScaleKey, v: string) => setComments((c) => ({ ...c, [key]: v }));

  const goTo = (n: number) => {
    setIdx(n);
    setShowErrors(false);
    setErr(null);
    window.scrollTo(0, 0);
  };

  const next = () => {
    if (missingOnPage.length > 0) {
      setShowErrors(true);
      document
        .getElementById(missingOnPage[0])
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!lastPage) {
      goTo(idx + 1);
      return;
    }
    void submit();
  };

  const submit = async () => {
    // Filet de sécurité : tout le questionnaire doit être complet avant l'envoi.
    const missingAll = REQUIRED_SCALE_KEYS.filter((k) => scales[k] == null);
    if (!usedSimilar || missingAll.length > 0) {
      setErr("Certaines questions n'ont pas de réponse. Reviens en arrière pour les compléter.");
      return;
    }
    setBusy(true);
    setErr(null);
    const cleanComments: Record<string, string> = {};
    for (const [k, v] of Object.entries(comments)) {
      if (v && v.trim()) cleanComments[k] = v.trim();
    }
    try {
      const res = await fetch(`/satisfaction/${token}/api/submit`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          prelimUsedSimilar: usedSimilar === "oui",
          prelimFunctions,
          prelimHelped,
          ...scales,
          ...texts,
          comments: cleanComments,
        }),
      });
      if (res.ok) {
        setDone(true);
        window.scrollTo(0, 0);
        return;
      }
      if (res.status === 404 || res.status === 409 || res.status === 410) {
        setInvalid(true);
        return;
      }
      setErr("Une erreur est survenue. Réessaie dans un instant — tes réponses sont conservées.");
    } catch {
      setErr("Impossible d'envoyer tes réponses. Vérifie ta connexion puis réessaie — tes réponses sont conservées.");
    } finally {
      setBusy(false);
    }
  };

  if (invalid) return <InvalidLink />;

  if (done) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[var(--bg)] px-6">
        <div className="max-w-md text-center">
          <div className="text-3xl mb-4">🙏</div>
          <h1 className="font-serif text-3xl text-slate-900 mb-3">MERCI !</h1>
          <p className="text-[15px] leading-relaxed text-slate-600">
            Tes réponses ont bien été enregistrées.
          </p>
        </div>
      </main>
    );
  }

  const renderBlock = (b: SurveyBlock) => {
    if (b.kind === "text") {
      const optional = b.key !== "q7_comment" && b.key !== "q13_comment";
      return (
        <div key={b.key} className="rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5">
          <p className="text-[15px] text-slate-800 mb-3">
            {fr(b.prompt)}
            {optional && <span className="text-slate-400"> (facultatif)</span>}
          </p>
          <FreeTextBlock value={texts[b.key] ?? ""} onChange={(v) => setText(b.key, v)} />
        </div>
      );
    }
    const miss = showErrors && scales[b.key] == null;
    return (
      <div
        key={b.key}
        id={b.key}
        className={`rounded-2xl border bg-white p-4 sm:p-5 ${
          miss ? "border-[var(--error)]" : "border-[var(--border)]"
        }`}
      >
        <p className="text-[15px] font-medium text-slate-900">{fr(b.title)}</p>
        <p className="mt-1 mb-4 text-[15px] text-slate-700">{fr(b.prompt)}</p>
        {b.kind === "scale" ? (
          <RadioList
            options={b.options.map((o) => ({ value: String(o.value), label: fr(o.label) }))}
            value={scales[b.key] != null ? String(scales[b.key]) : undefined}
            onChange={(v) => setScale(b.key, Number(v))}
          />
        ) : (
          <LikertScale
            name={b.key}
            scale={5}
            min={1}
            labels={[fr(b.endpoints[0]), fr(b.endpoints[1])]}
            value={scales[b.key]}
            onChange={(v) => setScale(b.key, v)}
          />
        )}
        {miss && <p className="mt-2 text-xs text-[var(--error)]">Réponse requise</p>}
        <CommentToggle
          value={comments[b.key] ?? ""}
          onChange={(v) => setComment(b.key, v)}
        />
      </div>
    );
  };

  const prelimMiss = showErrors && !usedSimilar;

  return (
    <>
      <main className={`${WIDTH} min-h-svh pb-32 pt-6`}>
        <ProgressBar
          value={((idx + 1) / pageCount) * 100}
          label={`Étape ${idx + 1} / ${pageCount}`}
        />

        {idx === 0 ? (
          <div>
            <h1 className="font-serif text-2xl leading-tight text-slate-900 mb-3">
              {fr(SATISFACTION_TITLE)}
            </h1>
            <p className="text-sm text-slate-500 mb-6">
              Nom du site web évalué&nbsp;:{" "}
              <span className="font-medium text-slate-700">{SATISFACTION_SITE_NAME}</span>
            </p>
            <div className="text-[17px] leading-relaxed text-slate-700 whitespace-pre-line">
              {fr(SATISFACTION_CONSIGNE)}
            </div>

            <div className="mt-5 rounded-2xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 p-4 sm:p-5">
              <p className="text-[15px] leading-relaxed text-slate-800">
                <span className="mr-1.5" aria-hidden>
                  🎯
                </span>
                {fr(SATISFACTION_HONESTY_NOTE)}
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-800">
                <span className="mr-1.5" aria-hidden>
                  💬
                </span>
                {fr(SATISFACTION_COMMENT_NOTE)}
              </p>
            </div>

            <div
              id="prelim"
              className={`mt-8 rounded-2xl border bg-white p-4 sm:p-5 ${
                prelimMiss ? "border-[var(--error)]" : "border-[var(--border)]"
              }`}
            >
              <p className="mb-4 text-[15px] text-slate-800">{fr(SATISFACTION_PRELIM.prompt)}</p>
              <RadioList
                options={[
                  { value: "oui", label: "Oui" },
                  { value: "non", label: "Non" },
                ]}
                value={usedSimilar}
                onChange={(v) => setUsedSimilar(v as "oui" | "non")}
              />
              {prelimMiss && <p className="mt-2 text-xs text-[var(--error)]">Réponse requise</p>}
              {usedSimilar === "oui" && (
                <div className="mt-4 space-y-4">
                  <div>
                    <p className="mb-2 text-[15px] text-slate-800">
                      {fr(SATISFACTION_PRELIM.functionsPrompt)}
                    </p>
                    <FreeTextBlock rows={3} value={prelimFunctions} onChange={setPrelimFunctions} />
                  </div>
                  <div>
                    <p className="mb-2 text-[15px] text-slate-800">
                      {fr(SATISFACTION_PRELIM.helpedPrompt)}
                    </p>
                    <FreeTextBlock rows={3} value={prelimHelped} onChange={setPrelimHelped} />
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          section && (
            <div>
              <h2 className="font-serif text-xl text-slate-900 mb-1">{fr(section.title)}</h2>
              {section.intro && (
                <p className="text-sm italic text-slate-500 mb-4">{fr(section.intro)}</p>
              )}
              <div className={`space-y-4 ${section.intro ? "" : "mt-4"}`}>
                {section.blocks.map(renderBlock)}
              </div>
            </div>
          )
        )}

        {showErrors && missingOnPage.length > 0 && (
          <p className="mt-4 text-sm text-[var(--error)]">
            {missingOnPage.length === 1
              ? "Il manque encore 1 réponse sur cette page."
              : `Il manque encore ${missingOnPage.length} réponses sur cette page.`}
          </p>
        )}
        {err && <p className="mt-4 text-sm text-[var(--error)]">{fr(err)}</p>}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur">
        <div className={`${WIDTH} flex items-center gap-3 py-3`}>
          {idx > 0 && (
            <Button variant="secondary" onClick={() => goTo(idx - 1)} className="flex-1">
              Retour
            </Button>
          )}
          <Button onClick={next} disabled={busy} className="flex-[2]">
            {busy ? "Envoi en cours…" : lastPage ? "Envoyer mes réponses" : "Suivant"}
          </Button>
        </div>
      </div>
    </>
  );
}
