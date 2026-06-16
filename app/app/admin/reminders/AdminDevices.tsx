"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Device = { id: string; label: string; createdAt: string | null; current?: boolean };

export function AdminDevices({ devices }: { devices: Device[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  const remove = async (id: string) => {
    setBusy(id);
    try {
      await fetch(`/admin/api/push-subscribe?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => {});
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  if (devices.length === 0) {
    return <p className="text-xs text-slate-400 mt-2">Aucun appareil abonné pour l&apos;instant.</p>;
  }

  return (
    <div className="mt-3">
      <div className="text-xs font-medium text-slate-600 mb-1">Appareils abonnés ({devices.length})</div>
      <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
        {devices.map((d) => (
          <li key={d.id} className="flex items-center justify-between gap-3 px-3 py-2">
            <div className="min-w-0">
              <div className="text-sm text-slate-800 truncate">{d.label}</div>
              <div className="text-xs text-slate-400">
                ajouté le {d.createdAt ? new Date(d.createdAt).toLocaleDateString("fr-CH", { day: "numeric", month: "short" }) : "—"}
              </div>
            </div>
            <button
              type="button"
              onClick={() => remove(d.id)}
              disabled={busy === d.id}
              className="text-xs text-slate-400 hover:text-red-600 disabled:opacity-50 flex-shrink-0"
            >
              {busy === d.id ? "…" : "Retirer"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
