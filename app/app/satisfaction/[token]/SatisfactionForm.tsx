"use client";
import { useMemo, useState } from "react";
import { Shell, Heading, Subheading, Body } from "@/components/student/Shell";
import { Button } from "@/components/student/Button";
import { RadioList } from "@/components/student/RadioList";
import { LikertScale } from "@/components/student/LikertScale";
import { FreeTextBlock } from "@/components/student/FreeTextBlock";
import { fr } from "@/lib/typo";
import {
  SATISFACTION_TITLE,
  SATISFACTION_SITE_NAME,
  SATISFACTION_CONSIGNE,
  SATISFACTION_PRELIM,
  SATISFACTION_SECTIONS,
  REQUIRED_SCALE_KEYS,
  type ScaleKey,
  type TextKey,
  type SurveyBlock,
} from "@/content/satisfaction";
import { InvalidLink } from "./InvalidLink";

export function SatisfactionForm({ token }: { token: string }) {
  const [scales, setScales] = useState<Partial<Record<ScaleKey, number>>>({});
  const [texts, setTexts] = useState<Partial<Record<TextKey, string>>>({});
  const [usedSimilar, setUsedSimilar] = useState<"oui" | "non" | undefined>(undefined);
  const [prelimFunctions, setPrelimFunctions] = useState("");
  const [prelimHelped, setPrelimHelped] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [done, setDone] = useState(false);
  const [invalid, setInvalid] = useState(false);

  const missing = useMemo(() => {
    const m: string[] = [];
    if (!usedSimilar) m.push("prelim");
    for (const k of REQUIRED_SCALE_KEYS) if (scales[k] == null) m.push(k);
    return m;
  }, [usedSimilar, scales]);

  const setScale = (key: ScaleKey, v: number) =>
    setScales((s) => ({ ...s, [key]: v }));
  const setText = (key: TextKey, v: string) =>
    setTexts((t) => ({ ...t, [key]: v }));

  const submit = async () => {
    if (missing.length > 0) {
      setShowErrors(true);
      document
        .getElementById(missing[0])
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setBusy(true);
    setErr(null);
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
      return (
        <div key={b.key} className="rounded-2xl border border-[var(--border)] bg-white p-4">
          <p className="text-[15px] text-slate-800 mb-3">
            {fr(b.prompt)} <span className="text-slate-400">(facultatif)</span>
          </p>
          <FreeTextBlock
            value={texts[b.key] ?? ""}
            onChange={(v) => setText(b.key, v)}
          />
        </div>
      );
    }
    const miss = showErrors && scales[b.key] == null;
    return (
      <div
        key={b.key}
        id={b.key}
        className={`rounded-2xl border bg-white p-4 ${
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
      </div>
    );
  };

  const prelimMiss = showErrors && !usedSimilar;

  return (
    <Shell>
      <Heading>{fr(SATISFACTION_TITLE)}</Heading>
      <Subheading>
        Nom du site web évalué&nbsp;: <span className="font-medium text-slate-700">{SATISFACTION_SITE_NAME}</span>
      </Subheading>
      <Body>{fr(SATISFACTION_CONSIGNE)}</Body>

      <div className="mt-8 space-y-10">
        {/* Question préliminaire */}
        <section>
          <div
            id="prelim"
            className={`rounded-2xl border bg-white p-4 ${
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
        </section>

        {SATISFACTION_SECTIONS.map((s) => (
          <section key={s.id}>
            <h2 className="font-serif text-xl text-slate-900 mb-1">{fr(s.title)}</h2>
            {s.intro && <p className="text-sm italic text-slate-500 mb-4">{fr(s.intro)}</p>}
            <div className={`space-y-4 ${s.intro ? "" : "mt-4"}`}>{s.blocks.map(renderBlock)}</div>
          </section>
        ))}

        <div className="pb-4">
          {showErrors && missing.length > 0 && (
            <p className="mb-3 text-sm text-[var(--error)]">
              {missing.length === 1
                ? "Il manque encore 1 réponse."
                : `Il manque encore ${missing.length} réponses.`}
            </p>
          )}
          {err && <p className="mb-3 text-sm text-[var(--error)]">{fr(err)}</p>}
          <Button onClick={submit} disabled={busy}>
            {busy ? "Envoi en cours…" : "Envoyer mes réponses"}
          </Button>
        </div>
      </div>
    </Shell>
  );
}
