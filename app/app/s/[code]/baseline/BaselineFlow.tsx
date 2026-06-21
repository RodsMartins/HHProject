"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Shell, Heading, Body, ProgressBar, NavFooter } from "@/components/student/Shell";
import { Button } from "@/components/student/Button";
import { LikertScale } from "@/components/student/LikertScale";
import { CheckboxList } from "@/components/student/CheckboxList";
import { RadioList } from "@/components/student/RadioList";
import { FreeTextBlock } from "@/components/student/FreeTextBlock";
import { BackBar } from "@/components/student/BackBar";
import type { BaselineSection, Item } from "@/content/types";
import { fr } from "@/lib/typo";

export function BaselineFlow({ code, sections }: { code: string; sections: BaselineSection[] }) {
  const baseline = sections;
  const router = useRouter();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    history.pushState({ idx }, "");
    const onPop = (e: PopStateEvent) => {
      const n = (e.state as { idx?: number } | null)?.idx;
      if (typeof n === "number") setIdx(n);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  const goIdx = (n: number) => {
    history.pushState({ idx: n }, "");
    setIdx(n);
  };

  const section = baseline[idx];
  const pct = ((idx + 1) / baseline.length) * 100;
  const isLast = idx === baseline.length - 1;

  const set = (key: string, v: unknown) => setAnswers((a) => ({ ...a, [key]: v }));

  const persistSection = async () => {
    setBusy(true);
    setErr(null);
    try {
      for (const it of section.items) {
        if (it.kind === "info") continue;
        const ans = answers[it.key];
        if (ans === undefined || ans === null || ans === "") continue;
        const res = await fetch(`/s/${code}/api/response`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ questionKey: it.key, moduleKey: "baseline", answer: ans }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      }
      if (isLast) {
        await fetch(`/s/${code}/api/response`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ questionKey: "_baseline_complete", moduleKey: "baseline", answer: true }),
        });
        router.push(`/s/${code}/sous-objectifs`);
      } else {
        goIdx(idx + 1);
        window.scrollTo({ top: 0 });
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  };

  const renderItem = (it: Item) => {
    switch (it.kind) {
      case "info":
        return <Body>{fr(it.body)}</Body>;
      case "likert":
        return (
          <div>
            <p className="text-[15px] text-slate-800 mb-3">{fr(it.prompt)}</p>
            <LikertScale
              name={it.key}
              scale={it.scale}
              min={it.min}
              labels={it.labels}
              value={(answers[it.key] as number) ?? undefined}
              onChange={(v) => set(it.key, v)}
            />
          </div>
        );
      case "checkbox": {
        const cur = (answers[it.key] as { values: string[]; other?: string }) ?? { values: [] };
        return (
          <div>
            <p className="text-[15px] text-slate-800 mb-3">{fr(it.prompt)}</p>
            <CheckboxList
              options={it.options}
              value={cur.values}
              onChange={(vs) => set(it.key, { ...cur, values: vs })}
              allowOther={it.allowOther}
              otherValue={cur.other}
              onOtherChange={(s) => set(it.key, { ...cur, other: s })}
            />
          </div>
        );
      }
      case "radio":
        return (
          <div>
            <p className="text-[15px] text-slate-800 mb-3">{fr(it.prompt)}</p>
            <RadioList
              options={it.options}
              value={(answers[it.key] as string) ?? undefined}
              onChange={(v) => set(it.key, v)}
            />
          </div>
        );
      case "text":
        return (
          <div>
            <p className="text-[15px] text-slate-800 mb-3">{fr(it.prompt)}</p>
            <FreeTextBlock
              rows={it.rows}
              placeholder={it.placeholder}
              value={(answers[it.key] as string) ?? ""}
              onChange={(v) => set(it.key, v)}
            />
          </div>
        );
      default:
        return null;
    }
  };

  const canProceed = useMemo(() => {
    return section.items.every((it) => {
      if (it.kind === "info") return true;
      const a = answers[it.key];
      if (it.kind === "text") return typeof a === "string" && a.trim().length > 0;
      return a !== undefined && a !== null;
    });
  }, [section, answers]);

  return (
    <Shell>
      {idx > 0 && <BackBar onBack={() => goIdx(idx - 1)} label="Étape précédente" />}
      <ProgressBar value={pct} label={`Étape ${idx + 1} / ${baseline.length}`} />
      {section.title && <Heading>{fr(section.title)}</Heading>}
      {section.intro && <Body>{fr(section.intro)}</Body>}
      <div className="mt-6 space-y-6">
        {section.items.map((it) => (
          <div key={it.key}>{renderItem(it)}</div>
        ))}
      </div>
      {err && <p className="mt-4 text-sm text-red-600">{err}</p>}
      <NavFooter>
        <div className="flex gap-3">
          {idx > 0 && (
            <Button variant="secondary" onClick={() => goIdx(idx - 1)} disabled={busy}>
              Retour
            </Button>
          )}
          <Button onClick={persistSection} disabled={busy || !canProceed}>
            {busy ? "Envoi…" : isLast ? "Terminer" : "Suivant"}
          </Button>
        </div>
      </NavFooter>
    </Shell>
  );
}
