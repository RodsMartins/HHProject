"use client";
import { useState } from "react";

export function LogoutButton({ code }: { code: string }) {
  const [busy, setBusy] = useState(false);
  const logout = async () => {
    setBusy(true);
    try {
      await fetch(`/s/${code}/api/auth`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      }).catch(() => {});
      window.location.href = "/au-revoir";
    } finally {
      setBusy(false);
    }
  };
  return (
    <button
      type="button"
      onClick={logout}
      disabled={busy}
      className="block text-left text-sm text-slate-400 hover:text-slate-600 disabled:opacity-50"
    >
      Se déconnecter
    </button>
  );
}
