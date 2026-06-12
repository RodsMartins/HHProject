"use client";
import { useState } from "react";

export function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // noop
    }
  };
  return (
    <details className="inline-block">
      <summary className="cursor-pointer text-xs text-[var(--primary)]">copier</summary>
      <div className="mt-1 flex items-center gap-2">
        <input
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
          className="w-72 rounded border border-[var(--border)] bg-white px-2 py-1 text-xs font-mono"
        />
        <button
          type="button"
          onClick={copy}
          className="rounded border border-[var(--border)] bg-white px-2 py-1 text-xs hover:bg-slate-50"
        >
          {copied ? "✓" : "Copier"}
        </button>
      </div>
    </details>
  );
}
