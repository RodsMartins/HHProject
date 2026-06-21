"use client";
import { useState } from "react";
import type { Exercise, Item, ExerciseSection } from "@/content/types";
import { Heading, Body, NavFooter } from "./Shell";
import { Button } from "./Button";
import { LikertScale } from "./LikertScale";
import { CheckboxList } from "./CheckboxList";
import { RadioList } from "./RadioList";
import { FreeTextBlock } from "./FreeTextBlock";
import { AudioPlayer } from "./AudioPlayer";
import { TwoAxis } from "./TwoAxis";
import { PomodoroTimer } from "./PomodoroTimer";
import { ContractForm } from "./ContractForm";
import { TimedTextBlock } from "./TimedTextBlock";
import { TaskListEditor } from "./TaskListEditor";
import { fr } from "@/lib/typo";
import { QuitExercise } from "./QuitExercise";

type Answers = Record<string, unknown>;

export function ExerciseScreen({
  code,
  exercise,
  section,
  onSubmitted,
  contractCount,
  isFirstPractice,
}: {
  code: string;
  exercise: Exercise;
  section: ExerciseSection;
  onSubmitted: () => void;
  contractCount?: number;
  isFirstPractice?: boolean;
}) {
  const [answers, setAnswers] = useState<Answers>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [pomodoroDone, setPomodoroDone] = useState(false);
  const [contractSaved, setContractSaved] = useState(false);

  // Méditation: à partir de la 2e pratique, proposer "à ma façon".
  const offerSelfPractice =
    exercise.selfPracticeOption === true && section === "core" && isFirstPractice === false;
  const [medMode, setMedMode] = useState<"guidee" | "ma_facon">("guidee");
  const selfPracticeActive = offerSelfPractice && medMode === "ma_facon";

  const baseItems = section === "intro" ? exercise.introItems : exercise.coreItems;
  // En mode "à ma façon", masquer les blocs audio (et l'info de préparation), garder le feedback.
  const items = selfPracticeActive
    ? baseItems.filter((it) => it.kind !== "audio" && it.key !== "prep")
    : baseItems;
  const set = (key: string, v: unknown) => setAnswers((a) => ({ ...a, [key]: v }));

  const renderItem = (item: Item) => {
    switch (item.kind) {
      case "info":
        return (
          <div className="rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] p-4">
            {item.title && <div className="font-medium text-slate-900 mb-1">{fr(item.title)}</div>}
            <div className="text-[15px] leading-relaxed text-slate-700 whitespace-pre-line">{fr(item.body)}</div>
          </div>
        );
      case "likert":
        return (
          <div>
            <p className="text-[15px] text-slate-800 mb-3">{fr(item.prompt)}</p>
            <LikertScale
              name={item.key}
              scale={item.scale}
              min={item.min}
              labels={item.labels}
              value={(answers[item.key] as number) ?? undefined}
              onChange={(v) => set(item.key, v)}
            />
          </div>
        );
      case "checkbox": {
        const cur = (answers[item.key] as { values: string[]; other?: string }) ?? { values: [] };
        const single = item.multiple === false;
        return (
          <div>
            <p className="text-[15px] text-slate-800 mb-3">
              {fr(item.prompt)}
              {single && <span className="text-xs text-slate-400 ml-2">(une seule réponse)</span>}
            </p>
            <CheckboxList
              options={item.options}
              value={cur.values}
              onChange={(vs) => {
                const next = single && vs.length > 0 ? [vs[vs.length - 1]] : vs;
                set(item.key, { ...cur, values: next });
              }}
              allowOther={item.allowOther}
              otherValue={cur.other}
              onOtherChange={(s) => set(item.key, { ...cur, other: s })}
            />
          </div>
        );
      }
      case "radio":
        return (
          <div>
            <p className="text-[15px] text-slate-800 mb-3">{fr(item.prompt)}</p>
            <RadioList
              options={item.options}
              value={(answers[item.key] as string) ?? undefined}
              onChange={(v) => set(item.key, v)}
            />
          </div>
        );
      case "text":
        return (
          <div>
            <p className="text-[15px] text-slate-800 mb-3">{fr(item.prompt)}</p>
            {item.timer ? (
              <TimedTextBlock
                rows={item.rows}
                placeholder={item.placeholder}
                value={(answers[item.key] as string) ?? ""}
                onChange={(v) => set(item.key, v)}
                defaultMin={item.timer.defaultMin}
                choices={item.timer.choices}
              />
            ) : (
              <FreeTextBlock
                rows={item.rows}
                placeholder={item.placeholder}
                value={(answers[item.key] as string) ?? ""}
                onChange={(v) => set(item.key, v)}
              />
            )}
          </div>
        );
      case "audio":
        return (
          <div className="space-y-3">
            <AudioPlayer
              audioKey={item.audioKey}
              title={fr(item.title)}
              durationS={item.durationS}
              onListened={() => set(item.key, { listened: true, listenedAt: new Date().toISOString() })}
            />
            {item.body && (
              <div className="rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] p-4 text-[15px] leading-relaxed text-slate-700 whitespace-pre-line">
                {fr(item.body)}
              </div>
            )}
          </div>
        );
      case "two_axis":
        return (
          <div>
            <p className="text-[15px] text-slate-800 mb-3">{fr(item.prompt)}</p>
            <TwoAxis
              items={item.items}
              xLabel={item.xLabel}
              yLabel={item.yLabel}
              onChange={(v) => set(item.key, v)}
            />
          </div>
        );
      case "pomodoro_timer":
        return (
          <PomodoroTimer
            durationMin={item.durationMin ?? 25}
            breakMin={item.breakMin ?? 5}
            onComplete={(min) => {
              setPomodoroDone(true);
              set(item.key, { completed: true, completedAt: new Date().toISOString(), durationMin: min ?? item.durationMin ?? 25 });
            }}
          />
        );
      case "contract_form":
        return (
          <ContractForm
            code={code}
            currentCount={contractCount ?? 0}
            variant={item.variant ?? "emotions"}
            onSaved={() => {
              setContractSaved(true);
              set(item.key, { saved: true });
            }}
          />
        );
      case "task_list":
        return <TaskListEditor code={code} />;
      case "step_break":
        return null;
    }
  };

  // Découpage en 2 pages si la section contient un step_break (ex. défusion).
  const breakIdx = items.findIndex((it) => it.kind === "step_break");
  const hasSteps = section === "core" && breakIdx !== -1;
  const [step, setStep] = useState<0 | 1>(0);
  const page1Items = hasSteps ? items.slice(0, breakIdx) : [];
  const page2Items = hasSteps ? items.slice(breakIdx + 1) : [];
  const renderItems = hasSteps ? (step === 0 ? page1Items : page2Items) : items.filter((it) => it.kind !== "step_break");
  // Page 1 complète : tous les items répondus (texte non vide, échelle choisie).
  const page1Complete = page1Items.every((it) => {
    if (it.kind === "info" || it.kind === "step_break") return true;
    const a = answers[it.key];
    if (it.kind === "text") return typeof a === "string" && a.trim().length > 0;
    return a !== undefined && a !== null;
  });
  // Récap des réponses texte de la page 1 (ex. la pensée), affiché en page 2.
  const page1Recap = page1Items
    .filter((it) => it.kind === "text" && typeof answers[it.key] === "string" && (answers[it.key] as string).trim().length > 0)
    .map((it) => ({ key: it.key, prompt: (it as { prompt?: string }).prompt ?? "", value: answers[it.key] as string }));

  const hasContractForm = items.some((it) => it.kind === "contract_form");

  const submit = async () => {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/s/${code}/api/attempt`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          moduleKey: exercise.key,
          exerciseKey: exercise.key,
          sectionKey: section,
          payload: answers,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? `HTTP ${res.status}`);
      }
      onSubmitted();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setBusy(false);
    }
  };

  return (
    <>
      <QuitExercise code={code} />
      <div className="text-xs uppercase tracking-wide text-slate-500 mb-2">
        {section === "intro" ? "Introduction" : "Pratique"}
      </div>
      <Heading>{exercise.title}</Heading>
      {section === "intro" && (
        <>
          <div className="rounded-2xl border border-[var(--border)] bg-white p-4 mb-4">
            <div className="text-xs uppercase tracking-wide text-slate-500 mb-1">Objectif</div>
            <Body>{fr(exercise.objective)}</Body>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-white p-4 mb-6">
            <div className="text-xs uppercase tracking-wide text-slate-500 mb-1">En quoi ça aide</div>
            <Body>{fr(exercise.rationale)}</Body>
          </div>
        </>
      )}
      {offerSelfPractice && (
        <div className="mb-6 rounded-2xl border border-[var(--border)] bg-white p-4">
          <p className="text-[15px] text-slate-800 mb-3">Comment veux-tu méditer aujourd&apos;hui ?</p>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                setMedMode("guidee");
                set("meditation_mode", "guidee");
              }}
              className={`w-full text-left rounded-xl border px-4 py-3 text-[15px] ${
                medMode === "guidee" ? "border-[var(--primary)] bg-[var(--primary)]/5" : "border-[var(--border)] bg-white hover:border-slate-400"
              }`}
            >
              🎧 Avec l&apos;audio guidé
            </button>
            <button
              type="button"
              onClick={() => {
                setMedMode("ma_facon");
                set("meditation_mode", "ma_facon");
              }}
              className={`w-full text-left rounded-xl border px-4 py-3 text-[15px] ${
                medMode === "ma_facon" ? "border-[var(--primary)] bg-[var(--primary)]/5" : "border-[var(--border)] bg-white hover:border-slate-400"
              }`}
            >
              🧘 À ma façon (ma propre vidéo, application, ou seul·e)
            </button>
          </div>
          {medMode === "ma_facon" && (
            <p className="mt-3 text-sm text-slate-600">
              Prends le temps de méditer comme tu préfères. Quand tu as terminé, réponds aux questions ci-dessous.
            </p>
          )}
        </div>
      )}
      {/* Page 2 (après step_break) : rappel des réponses texte de la page 1, ex. la pensée. */}
      {hasSteps && step === 1 && page1Recap.length > 0 && (
        <div className="mt-2 mb-2 rounded-2xl border border-[var(--accent)]/30 bg-gradient-to-br from-amber-50 to-white p-4 space-y-2">
          {page1Recap.map((it) => (
            <div key={it.key}>
              <div className="text-xs uppercase tracking-wide text-[var(--accent)] mb-1">{fr(it.prompt)}</div>
              <p className="text-[15px] italic text-slate-800">« {it.value} »</p>
            </div>
          ))}
        </div>
      )}
      <div className="mt-2 space-y-6">
        {(() => {
          const pomoIdx = renderItems.findIndex((i) => i.kind === "pomodoro_timer");
          const hideAfterPomo = pomoIdx !== -1 && !pomodoroDone;
          return renderItems.map((it, idx) => {
            if (hideAfterPomo && idx > pomoIdx) return null;
            return <div key={it.key}>{renderItem(it)}</div>;
          });
        })()}
      </div>
      {err && <p className="mt-4 text-sm text-red-600">{err}</p>}
      <NavFooter>
        {hasSteps && step === 0 ? (
          <Button onClick={() => { setStep(1); window.scrollTo({ top: 0 }); }} disabled={!page1Complete}>
            Continuer
          </Button>
        ) : (
          <div className={hasSteps ? "flex gap-3" : undefined}>
            {hasSteps && step === 1 && (
              <Button variant="secondary" onClick={() => { setStep(0); window.scrollTo({ top: 0 }); }} disabled={busy}>
                Retour
              </Button>
            )}
            <Button onClick={submit} disabled={busy || (hasContractForm && !contractSaved)}>
              {busy ? "Envoi…" : section === "intro" ? "Passer à la pratique" : "Valider"}
            </Button>
          </div>
        )}
      </NavFooter>
    </>
  );
}
