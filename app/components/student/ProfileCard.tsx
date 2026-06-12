"use client";
import type { Profile } from "@/content/types";

export function ProfileCard({
  profile,
  selected,
  onClick,
}: {
  profile: Profile;
  selected?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left rounded-2xl border bg-white overflow-hidden transition ${
        selected ? "border-[var(--primary)] ring-2 ring-[var(--primary)]/30" : "border-[var(--border)] hover:border-slate-400"
      }`}
    >
      <div className="h-1.5" style={{ background: profile.accent }} />
      <div className="p-4">
        <div className="text-lg font-serif text-slate-900">{profile.name}</div>
        <div className="text-sm text-slate-500 italic mt-0.5">{profile.tagline}</div>
      </div>
    </button>
  );
}
