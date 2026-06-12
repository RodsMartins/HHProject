"use client";

export function BackBar({ onBack, label = "Retour" }: { onBack: () => void; label?: string }) {
  return (
    <div className="-mx-5 -mt-6 mb-4 px-5 pt-4 pb-3 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur sticky top-0 z-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-slate-700 hover:text-[var(--primary)] -ml-2 px-2 py-1 rounded"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current">
          <path d="M12 4L5 10l7 6 1.4-1.4L8.8 10l4.6-4.6z" />
        </svg>
        {label}
      </button>
    </div>
  );
}
