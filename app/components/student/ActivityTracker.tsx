"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Envoie la page courante au serveur à chaque changement de route (suivi admin).
export function ActivityTracker({ code }: { code: string }) {
  const pathname = usePathname();
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (!pathname || pathname === last.current) return;
    last.current = pathname;
    fetch(`/s/${code}/api/track`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname, code]);
  return null;
}
