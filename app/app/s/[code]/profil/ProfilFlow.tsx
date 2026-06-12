"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Shell, Heading, Body, NavFooter } from "@/components/student/Shell";
import { Button } from "@/components/student/Button";
import { BackBar } from "@/components/student/BackBar";
import type { Profile } from "@/content/types";

export function ProfilFlow({ code, profiles }: { code: string; profiles: Profile[] }) {
  const router = useRouter();
  const [step, setStep] = useState<"intro" | "detail" | "info">("intro");
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    history.pushState({ step, index }, "");
    const onPop = (e: PopStateEvent) => {
      const s = (e.state as { step?: string; index?: number } | null) ?? null;
      if (s?.step === "intro" || s?.step === "detail" || s?.step === "info") setStep(s.step);
      else setStep("intro");
      if (typeof s?.index === "number") setIndex(s.index);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, index]);

  const goIntro = () => {
    history.pushState({ step: "intro", index }, "");
    setStep("intro");
  };
  const goDetail = (i: number) => {
    history.pushState({ step: "detail", index: i }, "");
    setIndex(i);
    setStep("detail");
    window.scrollTo({ top: 0 });
  };

  const submit = async () => {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/s/${code}/api/profile`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ profileKey: profiles[index].key }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      history.pushState({ step: "info", index }, "");
      setStep("info");
      window.scrollTo({ top: 0 });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setBusy(false);
    }
  };

  if (step === "intro") {
    return (
      <Shell>
        <Heading>Quel profil vous ressemble ?</Heading>
        <Body>
          La procrastination ne prend pas la même forme chez tout le monde. Vous découvrirez ci-après plusieurs profils illustrés à travers des situations du quotidien.
          {"\n\n"}
          L&apos;objectif n&apos;est pas de vous mettre dans une case, mais d&apos;identifier les mécanismes qui vous ressemblent le plus afin de vous proposer des exercices adaptés.
          {"\n\n"}
          Certaines personnes se reconnaissent dans plusieurs profils. Parcourez-les et choisissez celui qui vous parle <strong>le plus</strong>.
        </Body>
        <NavFooter>
          <Button onClick={() => goDetail(0)}>Voir les profils</Button>
        </NavFooter>
      </Shell>
    );
  }

  if (step === "info") {
    return (
      <Shell>
        <Heading>Comment fonctionne ton parcours</Heading>
        <Body>
          Dans chaque profil, il y a plusieurs exercices : certains sont spécifiques au profil, tandis que d&apos;autres sont plus généraux et visent à aider sur le plan pratique.
          {"\n\n"}
          Nous conseillons de regarder et de tester tous les exercices pendant les 2/3 premiers jours afin de commencer à les connaître et à les comprendre.
        </Body>
        <NavFooter>
          <Button onClick={() => router.push(`/s/${code}/accueil`)}>Découvrir mes exercices</Button>
        </NavFooter>
      </Shell>
    );
  }

  // step === "detail" — parcours séquentiel des profils
  const detail = profiles[index];
  return (
    <Shell>
      <BackBar onBack={goIntro} label="Introduction" />
      <div className="h-1.5 -mx-5 mb-4" style={{ background: detail.accent }} />
      <div className="text-xs uppercase tracking-wide text-slate-400 mb-1">
        Profil {index + 1} / {profiles.length}
      </div>
      <Heading>{detail.name}</Heading>
      <p className="italic text-slate-500 mb-4">{detail.tagline}</p>
      <Body>{detail.description}</Body>
      {err && <p className="mt-4 text-sm text-red-600">{err}</p>}
      <NavFooter>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={() => goDetail((index + 1) % profiles.length)}
            disabled={busy}
          >
            Profil suivant →
          </Button>
          <Button onClick={submit} disabled={busy}>
            {busy ? "Envoi…" : "C'est mon profil"}
          </Button>
        </div>
      </NavFooter>
    </Shell>
  );
}
