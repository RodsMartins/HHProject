"use client";
import { useEffect, useState } from "react";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const buf = new ArrayBuffer(raw.length);
  const arr = new Uint8Array(buf);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

type Status = "loading" | "unsupported" | "ios-needs-pwa" | "default" | "granted" | "denied" | "subscribing";

export function PushSetup({ code, vapidKey }: { code: string; vapidKey: string }) {
  const [status, setStatus] = useState<Status>("loading");
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    // @ts-expect-error standalone is iOS-only
    const isStandalone = window.navigator.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      if (isIOS && !isStandalone) {
        setStatus("ios-needs-pwa");
      } else {
        setStatus("unsupported");
      }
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
      const res = await fetch(`/s/${code}/api/push-subscribe`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: json.keys,
          userAgent: navigator.userAgent,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus("granted");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setStatus("default");
    }
  };

  if (status === "loading" || status === "unsupported") return null;

  if (status === "ios-needs-pwa") {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-white p-4 mb-4">
        <div className="text-[15px] font-medium text-slate-900 mb-1">🔔 Activer les rappels</div>
        <p className="text-sm text-slate-600">
          Sur iPhone, pour recevoir des rappels : appuie sur <strong>Partager</strong> puis <strong>« Sur l&apos;écran d&apos;accueil »</strong>. Ouvre ensuite l&apos;app depuis l&apos;icône.
        </p>
      </div>
    );
  }

  if (status === "granted") {
    return (
      <div className="rounded-2xl border border-[var(--success)]/30 bg-[var(--success)]/5 p-3 mb-4 text-sm text-slate-700">
        🔔 Rappels activés sur cet appareil.
      </div>
    );
  }

  if (status === "denied") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 mb-4 text-sm text-amber-900">
        Les notifications sont bloquées. Active-les dans les réglages de ton navigateur pour recevoir des rappels.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--accent)]/30 bg-amber-50/40 p-4 mb-4">
      <div className="text-[15px] font-medium text-slate-900 mb-1">🔔 Activer les rappels</div>
      <p className="text-sm text-slate-600 mb-3">
        Reçois une notification quand c&apos;est l&apos;heure de pratiquer un exercice.
      </p>
      {err && <p className="text-sm text-red-600 mb-2">{err}</p>}
      <button
        type="button"
        onClick={subscribe}
        disabled={status === "subscribing"}
        className="inline-flex h-10 items-center px-4 rounded-lg bg-[var(--primary)] text-white text-sm font-medium hover:bg-[var(--primary-hover)] disabled:opacity-50"
      >
        {status === "subscribing" ? "Activation…" : "Activer les notifications"}
      </button>
    </div>
  );
}
