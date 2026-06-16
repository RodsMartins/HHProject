"use client";
import { useEffect, useState } from "react";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

type Status = "loading" | "unsupported" | "ios-needs-pwa" | "default" | "granted" | "denied" | "subscribing";

export function AdminPushSetup({ vapidKey }: { vapidKey: string }) {
  const [status, setStatus] = useState<Status>("loading");
  const [err, setErr] = useState<string | null>(null);
  const [testMsg, setTestMsg] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  const sendTest = async () => {
    setTestMsg(null);
    setTesting(true);
    try {
      const res = await fetch("/admin/api/push-test", { method: "POST" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? `HTTP ${res.status}`);
      setTestMsg(`Notification de test envoyée (${j.sent} appareil${j.sent > 1 ? "s" : ""}). Vérifie ton écran.`);
    } catch (e) {
      setTestMsg(e instanceof Error ? e.message : "Erreur");
    } finally {
      setTesting(false);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    // @ts-expect-error standalone is iOS-only
    const isStandalone = window.navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      setStatus(isIOS && !isStandalone ? "ios-needs-pwa" : "unsupported");
      return;
    }
    if (isIOS && !isStandalone) {
      setStatus("ios-needs-pwa");
      return;
    }
    setStatus(Notification.permission as Status);
  }, []);

  const subscribe = async () => {
    setErr(null);
    setStatus("subscribing");
    try {
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        setStatus(perm as Status);
        return;
      }
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey) as BufferSource,
      });
      const json = sub.toJSON();
      const res = await fetch("/admin/api/push-subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ endpoint: json.endpoint, keys: json.keys, userAgent: navigator.userAgent }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus("granted");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setStatus("default");
    }
  };

  if (status === "loading") return null;
  if (status === "unsupported") {
    return <p className="text-xs text-slate-400">Notifications non supportées sur ce navigateur.</p>;
  }
  if (status === "ios-needs-pwa") {
    return (
      <p className="text-xs text-slate-500">
        Sur iPhone : « Partager » → « Sur l&apos;écran d&apos;accueil », puis ouvre l&apos;app depuis l&apos;icône pour activer les notifications.
      </p>
    );
  }
  if (status === "granted") {
    return (
      <div className="space-y-2">
        <p className="text-xs text-[var(--success,#3a7)]">🔔 Notifications activées sur cet appareil. Tu seras alerté·e à chaque nouveau rappel fixé.</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={sendTest}
            disabled={testing}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-[var(--border)] bg-white px-3 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {testing ? "Envoi…" : "Envoyer une notif de test"}
          </button>
          <button
            type="button"
            onClick={subscribe}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-[var(--border)] bg-white px-3 text-sm text-slate-500 hover:bg-slate-50"
          >
            Réabonner cet appareil
          </button>
        </div>
        <p className="text-xs text-slate-400">
          Si la notif de test n&apos;arrive pas, appuie sur « Réabonner cet appareil ».
        </p>
        {testMsg && <p className="text-xs text-slate-500">{testMsg}</p>}
        {err && <p className="text-xs text-red-600">{err}</p>}
      </div>
    );
  }
  if (status === "denied") {
    return <p className="text-xs text-amber-700">Notifications bloquées dans les réglages du navigateur. Autorise-les pour recevoir les alertes.</p>;
  }
  return (
    <div>
      <button
        type="button"
        onClick={subscribe}
        disabled={status === "subscribing"}
        className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--primary)] px-4 text-sm font-medium text-white hover:bg-[var(--primary-hover)] disabled:opacity-50"
      >
        {status === "subscribing" ? "Activation…" : "🔔 Activer les notifications sur cet appareil"}
      </button>
      {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
    </div>
  );
}
