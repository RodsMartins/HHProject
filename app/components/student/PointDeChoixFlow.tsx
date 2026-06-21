"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Heading, Body, NavFooter } from "./Shell";
import { Button } from "./Button";
import { BackBar } from "./BackBar";

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7;

type State = {
  // Step 2
  situation: string;
  emotions: string[];
  // Step 3 left
  leftActions: string[];
  leftBenefit: string;
  // Step 3 right
  rightActions: string[]; // chosen micro-actions
  rightAction: string; // selected single
  // Step 4
  tension: "oui" | "peut-etre" | "difficilement" | "non" | null;
  // Step 5
  commitmentDuration: number; // minutes for mini timer
  // Step 6
  noticed: string[];
  direction: "valeurs" | "evitement" | "melange" | null;
};

const SITUATION_SUGGESTIONS = [
  "Étudier un cours",
  "Répondre à un message",
  "Commencer un projet",
  "Faire une démarche administrative",
  "Ranger",
  "Aller au sport",
  "Écrire",
  "Travailler sur une candidature",
];

const EMOTIONS = [
  "anxiété",
  "fatigue",
  "ennui",
  "confusion",
  "peur d'échouer",
  "perfectionnisme",
  "découragement",
  "pression",
  "vide mental",
];

const LEFT_ACTIONS = [
  "scroller sur mon téléphone",
  "vérifier mes emails",
  "regarder une vidéo",
  "manger",
  "faire autre chose « rapidement »",
  "dormir",
  "programmer des vacances / sorties",
];

const LEFT_BENEFITS = [
  "soulagement",
  "distraction",
  "confort",
  "réduction du stress",
  "impression de contrôle",
  "repos",
  "éviter une émotion difficile",
];

const RIGHT_MICRO_ACTIONS = [
  "ouvrir le document",
  "écrire un titre",
  "travailler 3 minutes",
  "écrire une phrase imparfaite",
  "lire une page",
  "créer un plan",
  "envoyer un message",
  "préparer le matériel",
];

const NOTICED_OPTIONS = [
  "c'était moins difficile que prévu",
  "l'inconfort était toujours là mais gérable",
  "je me sens fier·ère",
  "je veux continuer un peu",
  "c'était difficile",
  "je me suis encore dispersé·e",
];

export function PointDeChoixFlow({ code, exerciseKey }: { code: string; exerciseKey: string }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [state, setState] = useState<State>({
    situation: "",
    emotions: [],
    leftActions: [],
    leftBenefit: "",
    rightActions: [],
    rightAction: "",
    tension: null,
    commitmentDuration: 3,
    noticed: [],
    direction: null,
  });
  const [otherEmotion, setOtherEmotion] = useState("");
  const [otherLeft, setOtherLeft] = useState("");
  const [otherBenefit, setOtherBenefit] = useState("");
  const [otherRight, setOtherRight] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // browser back-button history
  useEffect(() => {
    history.pushState({ step }, "");
    const onPop = (e: PopStateEvent) => {
      const s = (e.state as { step?: number } | null)?.step;
      if (typeof s === "number" && s >= 1 && s <= 7) setStep(s as Step);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const goStep = (s: Step) => {
    history.pushState({ step: s }, "");
    setStep(s);
    window.scrollTo({ top: 0 });
  };

  const toggleArr = (arr: string[], v: string): string[] =>
    arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];

  const submit = async () => {
    setBusy(true);
    setErr(null);
    try {
      const finalEmotions = [...state.emotions];
      if (otherEmotion.trim()) finalEmotions.push(`autre: ${otherEmotion.trim()}`);
      const finalLeft = [...state.leftActions];
      if (otherLeft.trim()) finalLeft.push(`autre: ${otherLeft.trim()}`);
      const payload = {
        situation: state.situation,
        emotions: finalEmotions,
        leftActions: finalLeft,
        leftBenefit: state.leftBenefit,
        rightAction: state.rightAction,
        tension: state.tension,
        commitmentDuration: state.commitmentDuration,
        noticed: state.noticed,
        direction: state.direction,
      };
      const res = await fetch(`/s/${code}/api/attempt`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          moduleKey: exerciseKey,
          exerciseKey,
          sectionKey: "core",
          payload,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      router.push(`/s/${code}/accueil`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setBusy(false);
    }
  };

  // ── STEP 1: Intro
  if (step === 1) {
    return (
      <>
        <div className="text-xs uppercase tracking-wide text-slate-500 mb-2">Point de choix</div>
        <Heading>Une route, deux directions</Heading>
        <div className="my-6 flex justify-center">
          <svg viewBox="0 0 220 170" className="w-56 h-44">
            <defs>
              <marker id="arrL" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#94A3B8" />
              </marker>
              <marker id="arrR" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto">
                <path d="M0,0 L8,4 L0,8 Z" fill="#A88B6F" />
              </marker>
            </defs>
            {/* trunk */}
            <line x1="110" y1="150" x2="110" y2="100" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
            {/* left branch (s'éloigne) */}
            <line x1="110" y1="100" x2="45" y2="45" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" strokeDasharray="5 4" markerEnd="url(#arrL)" />
            {/* right branch (se rapproche) */}
            <line x1="110" y1="100" x2="175" y2="45" stroke="#A88B6F" strokeWidth="3" strokeLinecap="round" markerEnd="url(#arrR)" />
            <circle cx="110" cy="100" r="6" fill="#4A6B7C" />
            <text x="36" y="34" textAnchor="middle" fontSize="12" fill="#64748B">s&apos;éloigne</text>
            <text x="182" y="34" textAnchor="middle" fontSize="12" fill="#A88B6F" fontWeight="600">se rapproche</text>
          </svg>
        </div>
        <Body>
          Chaque fois qu&apos;une tâche devient difficile, inconfortable ou stressante, nous arrivons à un <strong>point de choix</strong>.
          À ce moment-là, plusieurs directions deviennent possibles.
          {"\n\n"}
          Cet exercice ne sert pas à juger tes choix. Il sert à observer ce qui te rapproche — ou t&apos;éloigne — de ce qui compte pour toi.
        </Body>
        <NavFooter>
          <Button onClick={() => goStep(2)}>Commencer</Button>
        </NavFooter>
      </>
    );
  }

  // ── STEP 2: Situation
  if (step === 2) {
    const canContinue = state.situation.trim().length > 0 && (state.emotions.length > 0 || otherEmotion.trim().length > 0);
    return (
      <>
        <BackBar onBack={() => goStep(1)} label="Introduction" />
        <Heading>Quelle tâche évites-tu en ce moment ?</Heading>
        <textarea
          value={state.situation}
          onChange={(e) => setState({ ...state, situation: e.target.value })}
          placeholder="Ex: Commencer mon rapport…"
          rows={3}
          className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-[15px] outline-none focus:border-[var(--primary)] mb-3"
        />
        <div className="flex flex-wrap gap-2 mb-6">
          {SITUATION_SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setState({ ...state, situation: s })}
              className="rounded-full border border-[var(--border)] bg-white px-3 py-1.5 text-xs text-slate-700 hover:border-[var(--primary)] hover:text-[var(--primary)]"
            >
              {s}
            </button>
          ))}
        </div>

        <h2 className="text-[15px] text-slate-800 mb-3">Quand tu penses à cette tâche, que ressens-tu ?</h2>
        <div className="flex flex-wrap gap-2 mb-3">
          {EMOTIONS.map((e) => {
            const on = state.emotions.includes(e);
            return (
              <button
                key={e}
                type="button"
                onClick={() => setState({ ...state, emotions: toggleArr(state.emotions, e) })}
                className={`rounded-full border px-3 py-1.5 text-sm transition ${
                  on
                    ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                    : "border-[var(--border)] bg-white text-slate-700 hover:border-slate-400"
                }`}
              >
                {e}
              </button>
            );
          })}
        </div>
        <input
          value={otherEmotion}
          onChange={(e) => setOtherEmotion(e.target.value)}
          placeholder="Autre émotion…"
          className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--primary)] mb-6"
        />

        {(state.emotions.length > 0 || otherEmotion.trim().length > 0) && (
          <div className="rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] p-4 mb-6 text-[14px] text-slate-700 italic">
            Beaucoup de comportements de procrastination commencent simplement par une tentative d&apos;échapper à un inconfort. Ce que tu ressens fait sens.
          </div>
        )}

        <NavFooter>
          <Button onClick={() => goStep(3)} disabled={!canContinue}>Continuer</Button>
        </NavFooter>
      </>
    );
  }

  // ── STEP 3: Point de choix (gauche + droite)
  if (step === 3) {
    const canContinue = (state.leftActions.length > 0 || otherLeft.trim().length > 0) && state.leftBenefit && state.rightAction;
    return (
      <>
        <BackBar onBack={() => goStep(2)} label="Situation" />
        <div className="text-xs uppercase tracking-wide text-slate-500 mb-2">Le point de choix</div>
        <Heading>Deux directions possibles</Heading>
        <Body>
          À l&apos;idée de {state.situation || "ta tâche"}, tu ressens :
          {state.emotions.length > 0 ? ` ${state.emotions.join(", ")}.` : " un inconfort."}
          {"\n\n"}
          Tu arrives maintenant à un point de choix.
        </Body>

        {/* BRANCHE GAUCHE */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-xs uppercase tracking-wide text-slate-500 mb-1">← Branche gauche</div>
          <h3 className="font-medium text-slate-800 mb-3">Actions qui éloignent de ce qui compte</h3>
          <p className="text-sm text-slate-700 mb-2">Qu&apos;as-tu envie de faire à la place ?</p>
          <div className="flex flex-wrap gap-2 mb-3">
            {LEFT_ACTIONS.map((a) => {
              const on = state.leftActions.includes(a);
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() => setState({ ...state, leftActions: toggleArr(state.leftActions, a) })}
                  className={`rounded-full border px-3 py-1.5 text-sm ${on ? "border-slate-500 bg-slate-200 text-slate-800" : "border-slate-300 bg-white text-slate-600 hover:border-slate-400"}`}
                >
                  {a}
                </button>
              );
            })}
          </div>
          <input
            value={otherLeft}
            onChange={(e) => setOtherLeft(e.target.value)}
            placeholder="Autre action…"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-500 mb-4"
          />

          {(state.leftActions.length > 0 || otherLeft.trim().length > 0) && (
            <>
              <p className="text-sm text-slate-700 mb-2">Qu&apos;est-ce que cette action t&apos;apporte immédiatement ?</p>
              <div className="flex flex-wrap gap-2 mb-3">
                {LEFT_BENEFITS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => { setOtherBenefit(""); setState({ ...state, leftBenefit: b }); }}
                    className={`rounded-full border px-3 py-1.5 text-sm ${state.leftBenefit === b && !otherBenefit ? "border-slate-500 bg-slate-200 text-slate-800" : "border-slate-300 bg-white text-slate-600 hover:border-slate-400"}`}
                  >
                    {b}
                  </button>
                ))}
              </div>
              <input
                value={otherBenefit}
                onChange={(e) => { setOtherBenefit(e.target.value); setState({ ...state, leftBenefit: e.target.value }); }}
                placeholder="Autre… (écris le tien)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-slate-500 mb-3"
              />
              {state.leftBenefit && (
                <div className="rounded-lg bg-white border border-slate-200 p-3 text-sm text-slate-700 italic">
                  Cela a du sens. Ton cerveau essaie probablement de réduire un inconfort immédiat.
                </div>
              )}
            </>
          )}
        </section>

        {/* BRANCHE DROITE */}
        <section className="mt-4 rounded-2xl border border-[var(--accent)]/30 bg-gradient-to-br from-amber-50 to-white p-4">
          <div className="text-xs uppercase tracking-wide text-[var(--accent)] mb-1">→ Branche droite</div>
          <h3 className="font-medium text-slate-800 mb-3">Actions qui te rapprochent de tes valeurs</h3>
          <p className="text-sm text-slate-700 mb-2">
            Quel serait un <strong>petit pas</strong> réaliste vers cette direction ?
          </p>
          <p className="text-xs text-slate-500 mb-3 italic">Pas « finir le rapport ». Juste un micro-pas.</p>
          <div className="flex flex-col gap-2">
            {RIGHT_MICRO_ACTIONS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => { setOtherRight(""); setState({ ...state, rightAction: a }); }}
                className={`text-left rounded-lg border px-3 py-2 text-sm ${state.rightAction === a && !otherRight ? "border-[var(--accent)] bg-[var(--accent)]/10 text-slate-800" : "border-[var(--border)] bg-white text-slate-700 hover:border-[var(--accent)]"}`}
              >
                {a}
              </button>
            ))}
            <input
              value={otherRight}
              onChange={(e) => { setOtherRight(e.target.value); setState({ ...state, rightAction: e.target.value }); }}
              placeholder="Autre micro-pas… (écris le tien)"
              className="w-full rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
            />
          </div>
        </section>

        <NavFooter>
          <Button onClick={() => goStep(4)} disabled={!canContinue}>Continuer</Button>
        </NavFooter>
      </>
    );
  }

  // ── STEP 4: Tension intérieure
  if (step === 4) {
    return (
      <>
        <BackBar onBack={() => goStep(3)} label="Point de choix" />
        <Heading>La tension intérieure</Heading>
        <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] p-4 mb-6">
          <p className="text-[15px] text-slate-700 italic">
            Tu n&apos;as pas besoin d&apos;éliminer l&apos;inconfort pour avancer.
          </p>
        </div>
        <p className="text-[15px] text-slate-800 mb-4">
          Peux-tu faire cette petite action (<strong>{state.rightAction}</strong>) même avec cette émotion présente ?
        </p>
        <div className="space-y-2">
          {(
            [
              { v: "oui", label: "Oui probablement" },
              { v: "peut-etre", label: "Peut-être" },
              { v: "difficilement", label: "Difficilement" },
              { v: "non", label: "Non" },
            ] as const
          ).map((o) => (
            <button
              key={o.v}
              type="button"
              onClick={() => setState({ ...state, tension: o.v })}
              className={`w-full text-left rounded-xl border px-4 py-3 text-[15px] ${state.tension === o.v ? "border-[var(--primary)] bg-[var(--primary)]/5" : "border-[var(--border)] bg-white hover:border-slate-400"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
        {(state.tension === "difficilement" || state.tension === "non") && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Réduisons encore l&apos;action. Choisis plus petit :
            <div className="mt-2 flex flex-col gap-2">
              {["ouvrir seulement le document", "rester assis 30 secondes", "écrire juste le nom du fichier"].map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setState({ ...state, rightAction: a, tension: "oui" })}
                  className="text-left rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm hover:bg-amber-100"
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
        )}
        <NavFooter>
          <Button onClick={() => goStep(5)} disabled={!state.tension || state.tension === "non" || state.tension === "difficilement"}>
            Continuer
          </Button>
        </NavFooter>
      </>
    );
  }

  // ── STEP 5: Engagement
  if (step === 5) {
    return (
      <>
        <BackBar onBack={() => goStep(4)} label="Tension" />
        <Heading>Mon action engagée</Heading>
        <div className="my-4 rounded-2xl border border-[var(--accent)]/40 bg-gradient-to-br from-amber-50 to-white p-5">
          <div className="text-xs uppercase tracking-wide text-[var(--accent)] mb-2">Mon engagement</div>
          <div className="space-y-3 text-slate-800">
            <div>
              <div className="text-xs text-slate-500">Tâche</div>
              <div className="font-medium">{state.situation}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Petit pas</div>
              <div className="font-medium text-[var(--primary)]">{state.rightAction}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Durée</div>
              <select
                value={state.commitmentDuration}
                onChange={(e) => setState({ ...state, commitmentDuration: parseInt(e.target.value, 10) })}
                className="rounded-lg border border-[var(--border)] bg-white px-2 py-1 text-sm font-medium"
              >
                <option value={1}>1 minute</option>
                <option value={3}>3 minutes</option>
                <option value={5}>5 minutes</option>
                <option value={10}>10 minutes</option>
              </select>
            </div>
          </div>
        </div>
        <CommitTimer durationMin={state.commitmentDuration} onComplete={() => goStep(6)} />
        <NavFooter>
          <Button variant="secondary" onClick={() => goStep(6)}>Passer au retour réflexif</Button>
        </NavFooter>
      </>
    );
  }

  // ── STEP 6: Retour réflexif
  if (step === 6) {
    return (
      <>
        <BackBar onBack={() => goStep(5)} label="Engagement" />
        <Heading>Qu&apos;as-tu remarqué ?</Heading>
        <div className="space-y-2 mt-4">
          {NOTICED_OPTIONS.map((o) => {
            const on = state.noticed.includes(o);
            return (
              <button
                key={o}
                type="button"
                onClick={() => setState({ ...state, noticed: toggleArr(state.noticed, o) })}
                className={`w-full text-left rounded-xl border px-4 py-3 text-[15px] ${on ? "border-[var(--primary)] bg-[var(--primary)]/5" : "border-[var(--border)] bg-white hover:border-slate-400"}`}
              >
                {o}
              </button>
            );
          })}
        </div>
        <h3 className="text-[15px] text-slate-800 mt-6 mb-3">Quelle direction as-tu prise aujourd&apos;hui ?</h3>
        <div className="space-y-2">
          {(
            [
              { v: "valeurs", label: "Légèrement vers mes valeurs" },
              { v: "evitement", label: "Plutôt vers l'évitement" },
              { v: "melange", label: "Un mélange des deux" },
            ] as const
          ).map((o) => (
            <button
              key={o.v}
              type="button"
              onClick={() => setState({ ...state, direction: o.v })}
              className={`w-full text-left rounded-xl border px-4 py-3 text-[15px] ${state.direction === o.v ? "border-[var(--primary)] bg-[var(--primary)]/5" : "border-[var(--border)] bg-white hover:border-slate-400"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <NavFooter>
          <Button onClick={() => goStep(7)} disabled={!state.direction}>Continuer</Button>
        </NavFooter>
      </>
    );
  }

  // ── STEP 7: Conclusion
  return (
    <>
      <Heading>Une direction, pas une victoire</Heading>
      <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] p-5 my-6 space-y-4">
        <p className="text-[16px] leading-relaxed text-slate-700 italic">
          Un choix engagé n&apos;est pas forcément spectaculaire. Souvent, il ressemble simplement à un petit pas fait malgré l&apos;inconfort.
        </p>
        <p className="text-[16px] leading-relaxed text-slate-700 italic">
          Le but n&apos;est pas d&apos;être parfait ou de ne plus jamais procrastiner. Le but est de développer ta capacité à choisir consciemment la direction que tu veux donner à ta vie.
        </p>
      </div>
      {err && <p className="text-sm text-red-600">{err}</p>}
      <NavFooter>
        <Button onClick={submit} disabled={busy}>
          {busy ? "Enregistrement…" : "Terminer"}
        </Button>
      </NavFooter>
    </>
  );
}

function CommitTimer({ durationMin, onComplete }: { durationMin: number; onComplete?: () => void }) {
  // Horloge murale (endAt) : ne gèle pas quand l'écran se verrouille / l'app passe en arrière-plan.
  const [endAt, setEndAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const beepedRef = useRef(false);

  useEffect(() => {
    if (endAt === null) return;
    const tick = () => setNow(Date.now());
    intervalRef.current = setInterval(tick, 250);
    const onVis = () => { if (document.visibilityState === "visible") tick(); };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", tick);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", tick);
    };
  }, [endAt]);

  const remaining = endAt === null ? null : Math.max(0, Math.ceil((endAt - now) / 1000));
  const done = remaining === 0;

  useEffect(() => {
    if (done && !beepedRef.current) {
      beepedRef.current = true;
      try {
        const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.frequency.value = 660;
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.0);
        o.start(); o.stop(ctx.currentTime + 1.1);
      } catch {}
    }
  }, [done, onComplete]);

  const start = () => {
    beepedRef.current = false;
    setNow(Date.now());
    setEndAt(Date.now() + durationMin * 60_000);
  };

  if (remaining === null) {
    return (
      <button
        type="button"
        onClick={start}
        className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[var(--primary)] text-white text-base font-medium hover:bg-[var(--primary-hover)]"
      >
        Je commence maintenant
      </button>
    );
  }
  const m = Math.floor(remaining / 60);
  const s = (remaining % 60).toString().padStart(2, "0");
  return (
    <div className="rounded-2xl border border-[var(--accent)]/30 bg-amber-50 p-5 text-center">
      {done ? (
        <>
          <div className="text-sm text-[var(--accent)] uppercase tracking-wide mb-1">Temps écoulé</div>
          <div className="text-3xl font-serif text-slate-800">Bravo</div>
          <p className="text-sm text-slate-600 mt-2">Tu as fait le pas. C&apos;est une direction.</p>
        </>
      ) : (
        <>
          <div className="text-xs uppercase tracking-wide text-slate-500 mb-1">Temps restant</div>
          <div className="text-5xl font-serif tabular-nums text-[var(--accent)]">{m}:{s}</div>
          <p className="text-xs text-slate-500 mt-3">Reste avec ton inconfort. L&apos;objectif n&apos;est pas la performance, mais la direction.</p>
        </>
      )}
    </div>
  );
}
