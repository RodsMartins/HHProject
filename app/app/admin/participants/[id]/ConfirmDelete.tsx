"use client";
import { useState } from "react";

export function ConfirmDelete({
  id,
  deleteAction,
}: {
  id: string;
  deleteAction: (formData: FormData) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 items-center justify-center rounded-lg border border-red-200 bg-red-50 px-4 text-sm text-red-700 hover:bg-red-100"
      >
        Supprimer définitivement…
      </button>
    );
  }
  return (
    <form action={deleteAction} className="flex flex-wrap items-center gap-2 rounded-lg border border-red-300 bg-red-50 p-3">
      <input type="hidden" name="id" value={id} />
      <span className="text-sm text-red-800">
        Tapez <span className="font-mono font-bold">SUPPRIMER</span> pour confirmer (irréversible) :
      </span>
      <input
        name="confirm"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        autoFocus
        className="rounded border border-red-300 bg-white px-3 py-1.5 text-sm font-mono"
      />
      <button
        type="submit"
        disabled={confirm !== "SUPPRIMER"}
        className="inline-flex h-9 items-center justify-center rounded bg-red-600 px-3 text-sm text-white hover:bg-red-700 disabled:opacity-40 disabled:pointer-events-none"
      >
        Supprimer
      </button>
      <button
        type="button"
        onClick={() => {
          setOpen(false);
          setConfirm("");
        }}
        className="text-sm text-slate-600 hover:underline"
      >
        Annuler
      </button>
    </form>
  );
}
