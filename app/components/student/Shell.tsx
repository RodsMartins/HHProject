import type { ReactNode } from "react";

export function Shell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  // `wide` n'élargit QUE sur grand écran (desktop) ; sur mobile reste en colonne étroite.
  return (
    <main className={`mx-auto w-full min-h-svh px-5 pb-28 pt-6 ${wide ? "max-w-md lg:max-w-6xl" : "max-w-md"}`}>
      {children}
    </main>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const pct = Math.round(Math.max(0, Math.min(100, value)));
  return (
    <div className="mb-6">
      {label && <div className="mb-1 text-xs text-slate-500">{label}</div>}
      <div className="h-1.5 w-full rounded-full bg-slate-200/70 overflow-hidden">
        <div
          className="h-full bg-[var(--primary)] transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function NavFooter({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 border-t border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur">
      <div className="mx-auto w-full max-w-md px-5 py-3">{children}</div>
    </div>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  return (
    <h1 className="font-serif text-2xl leading-tight text-slate-900 mb-3">{children}</h1>
  );
}

export function Subheading({ children }: { children: ReactNode }) {
  return <p className="text-sm text-slate-500 mb-6">{children}</p>;
}

export function Body({ children }: { children: ReactNode }) {
  return <div className="text-[17px] leading-relaxed text-slate-700 whitespace-pre-line">{children}</div>;
}
