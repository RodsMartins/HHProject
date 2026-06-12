"use client";
import { useEffect, useState } from "react";

export function ProfileButton({
  name,
  tagline,
  description,
  accent,
}: {
  name: string;
  tagline: string;
  description: string;
  accent: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Voulez-vous voir le détail du profil ?"
        className="inline-flex items-center gap-1.5 text-left text-slate-700 underline decoration-dotted decoration-slate-300 underline-offset-4 hover:decoration-[var(--primary)] hover:text-[var(--primary)]"
      >
        <span className="inline-block h-2 w-2 rounded-full" style={{ background: accent }} aria-hidden />
        <strong className="font-medium">{name}</strong>
        <span className="text-xs text-slate-400">ⓘ</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full sm:max-w-md max-h-[85vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1.5" style={{ background: accent }} />
            <div className="p-5">
              <div className="flex items-baseline justify-between mb-1">
                <h2 className="font-serif text-2xl text-slate-900">{name}</h2>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="h-8 w-8 rounded-full text-slate-400 hover:bg-slate-100"
                  aria-label="Fermer"
                >
                  ×
                </button>
              </div>
              <p className="italic text-slate-500 mb-4">{tagline}</p>
              <div className="text-[15px] leading-relaxed text-slate-700 whitespace-pre-line">
                {description}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[var(--primary)] text-white font-medium hover:bg-[var(--primary-hover)]"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
