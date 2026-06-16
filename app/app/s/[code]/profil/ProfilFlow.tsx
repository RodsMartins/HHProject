"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Shell, Heading, Body, NavFooter } from "@/components/student/Shell";
import { Button } from "@/components/student/Button";
import { ProfileCard } from "@/components/student/ProfileCard";
import { BackBar } from "@/components/student/BackBar";
import type { Profile } from "@/content/types";

type Step = "intro" | "list" | "detail" | "info";

export function ProfilFlow({ code, profiles }: { code: string; profiles: Profile[] }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("intro");
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    history.pushState({ step }, "");
    const onPop = (e: PopStateEvent) => {
      const s = (e.state as { step?: Step } | null)?.step;
      if (s === "intro" || s === "list" || s === "detail" || s === "info") setStep(s);
      else setStep("intro");
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const goStep = (next: Step) => {
    history.pushState({ step: next }, "");
    setStep(next);
    window.scrollTo({ top: 0 });
  };

  const submit = async () => {
    if (!selected) return;
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/s/${code}/api/profile`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ profileKey: selected }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      goStep("info");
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
          La procrastination ne prend pas la même forme chez tout le monde. Vous trouverez ci-dessous plusieurs profils illustrés à travers des situations du quotidien.
          {"\n\n"}
          L&apos;objectif n&apos;est pas de vous mettre dans une case, mais d&apos;identifier les mécanismes qui vous ressemblent le plus afin de vous proposer des exercices adaptés.
          {"\n\n"}
          Certaines personnes se reconnaissent dans plusieurs profils. Choisissez celui qui vous parle <strong>le plus</strong>.
        </Body>
        <NavFooter>
          <Button onClick={() => goStep("list")}>Voir les profils</Button>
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

  const detail = selected ? profiles.find((p) => p.key === selected) : null;
  if (step === "detail" && detail) {
    return (
      <Shell>
        <BackBar onBack={() => goStep("list")} label="Tous les profils" />
        <div className="h-1.5 -mx-5 mb-4" style={{ background: detail.accent }} />
        <Heading>{detail.name}</Heading>
        <p className="italic text-slate-500 mb-4">{detail.tagline}</p>
        <Body>{detail.description}</Body>
        {err && <p className="mt-4 text-sm text-red-600">{err}</p>}
        <NavFooter>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => goStep("list")} disabled={busy}>
              Voir les autres profils
            </Button>
            <Button onClick={submit} disabled={busy}>
              {busy ? "Envoi…" : "C'est mon profil"}
            </Button>
          </div>
        </NavFooter>
      </Shell>
    );
  }

  // step === "list"
  return (
    <Shell>
      <BackBar onBack={() => goStep("intro")} label="Introduction" />
      <Heading>Choisissez votre profil</Heading>
      <Body>Touchez un profil pour lire la description complète.</Body>
      <div className="mt-6 space-y-3">
        {profiles.map((p) => (
          <ProfileCard
            key={p.key}
            profile={p}
            selected={selected === p.key}
            onClick={() => {
              setSelected(p.key);
              goStep("detail");
            }}
          />
        ))}
      </div>
    </Shell>
  );
}
