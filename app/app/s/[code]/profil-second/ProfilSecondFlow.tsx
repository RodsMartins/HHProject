"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Shell, Heading, Body, NavFooter } from "@/components/student/Shell";
import { Button } from "@/components/student/Button";
import { ProfileCard } from "@/components/student/ProfileCard";
import { BackBar } from "@/components/student/BackBar";
import type { Profile } from "@/content/types";

export function ProfilSecondFlow({
  code,
  profiles,
  currentKey,
}: {
  code: string;
  profiles: Profile[];
  currentKey: string;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async () => {
    if (!selected) return;
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/s/${code}/api/switch-profile`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ profileKey: selected }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? `HTTP ${res.status}`);
      }
      router.push(`/s/${code}/accueil`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setBusy(false);
    }
  };

  const detail = selected ? profiles.find((p) => p.key === selected) : null;

  if (confirming && detail) {
    return (
      <Shell>
        <BackBar onBack={() => setConfirming(false)} label="Choisir un autre" />
        <Heading>Confirmer le changement</Heading>
        <Body>
          Tu vas basculer sur le profil <strong>{detail.name}</strong>. Tu garderas l'accès à toutes tes données et exercices passés, mais ta page d'accueil te proposera désormais les exercices liés à ce nouveau profil.
        </Body>
        {err && <p className="mt-4 text-sm text-red-600">{err}</p>}
        <NavFooter>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setConfirming(false)} disabled={busy}>
              Annuler
            </Button>
            <Button onClick={submit} disabled={busy}>
              {busy ? "Bascule…" : "Confirmer"}
            </Button>
          </div>
        </NavFooter>
      </Shell>
    );
  }

  if (detail) {
    return (
      <Shell>
        <BackBar onBack={() => setSelected(null)} label="Tous les profils" />
        <div className="h-1.5 -mx-5 mb-4" style={{ background: detail.accent }} />
        <Heading>{detail.name}</Heading>
        <p className="italic text-slate-500 mb-4">{detail.tagline}</p>
        <Body>{detail.description}</Body>
        <NavFooter>
          <Button onClick={() => setConfirming(true)}>Choisir ce profil</Button>
        </NavFooter>
      </Shell>
    );
  }

  return (
    <Shell>
      <BackBar onBack={() => router.push(`/s/${code}/accueil`)} label="Accueil" />
      <Heading>Essayer un autre profil</Heading>
      <Body>
        Tu as terminé 2 semaines de pratique. Si tu veux explorer un autre profil de procrastination, choisis-le ci-dessous.
      </Body>
      <div className="mt-6 space-y-3">
        {profiles.map((p) => (
          <ProfileCard
            key={p.key}
            profile={p}
            selected={selected === p.key}
            onClick={() => setSelected(p.key)}
          />
        ))}
      </div>
    </Shell>
  );
}
