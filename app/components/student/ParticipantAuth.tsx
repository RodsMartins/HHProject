"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Shell, Heading, Body, NavFooter } from "./Shell";

type Mode = "signup" | "login" | "change";

const COPY: Record<Mode, { title: string; intro: string; cta: string; confirm: boolean }> = {
  signup: {
    title: "Crée ton mot de passe",
    intro:
      "Pour protéger ton parcours, choisis un mot de passe. Tu le saisiras à chaque nouvelle connexion sur cet appareil.",
    cta: "Créer mon mot de passe",
    confirm: true,
  },
  login: {
    title: "Connexion",
    intro: "Entre ton mot de passe pour accéder à ton parcours.",
    cta: "Se connecter",
    confirm: false,
  },
  change: {
    title: "Choisis un nouveau mot de passe",
    intro:
      "Ton mot de passe a été réinitialisé. Choisis-en un nouveau pour continuer.",
    cta: "Enregistrer",
    confirm: true,
  },
};

export function ParticipantAuth({ code, mode }: { code: string; mode: Mode }) {
  const router = useRouter();
  const c = COPY[mode];
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async () => {
    setErr(null);
    setBusy(true);
    try {
      const res = await fetch(`/s/${code}/api/auth`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: mode, password, confirm }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? `Erreur (HTTP ${res.status}).`);
      }
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setBusy(false);
    }
  };

  return (
    <Shell>
      <div className="pt-10">
        <Heading>{c.title}</Heading>
        <Body>{c.intro}</Body>
      </div>
      <div className="mt-6 space-y-3">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Mot de passe</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !c.confirm) submit(); }}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-[15px] outline-none focus:border-[var(--primary)]"
          />
        </div>
        {c.confirm && (
          <div>
            <label className="block text-xs text-slate-500 mb-1">Confirme le mot de passe</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-[15px] outline-none focus:border-[var(--primary)]"
            />
          </div>
        )}
      </div>
      {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
      <NavFooter>
        <button
          type="button"
          onClick={submit}
          disabled={busy || !password}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-5 text-base font-medium text-white hover:bg-[var(--primary-hover)] disabled:opacity-50"
        >
          {busy ? "…" : c.cta}
        </button>
      </NavFooter>
    </Shell>
  );
}
