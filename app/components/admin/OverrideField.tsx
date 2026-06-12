import { fieldName } from "@/lib/save-overrides";

export function OverrideField({
  scope,
  scopeKey,
  field,
  label,
  defaultValue,
  currentValue,
  rows = 1,
}: {
  scope: string;
  scopeKey: string;
  field: string;
  label: string;
  defaultValue: string;
  currentValue: string;
  rows?: number;
}) {
  const overridden = currentValue !== defaultValue;
  const name = fieldName(scope, scopeKey, field, defaultValue);
  const inputClass =
    "w-full rounded-lg border px-3 py-2 text-[14px] outline-none focus:border-[var(--primary)] " +
    (overridden ? "border-amber-300 bg-amber-50" : "border-[var(--border)] bg-white");
  return (
    <div className="mb-3">
      <div className="flex items-baseline justify-between mb-1">
        <label className="text-xs text-slate-500">{label}</label>
        {overridden && <span className="text-[10px] text-amber-600 font-medium">modifié</span>}
      </div>
      {rows > 1 ? (
        <textarea name={name} defaultValue={currentValue} rows={rows} className={inputClass} />
      ) : (
        <input name={name} defaultValue={currentValue} className={inputClass} />
      )}
      {overridden && (
        <div className="mt-1 text-[11px] text-slate-400 italic">
          Défaut : <span className="font-mono">{defaultValue.length > 120 ? defaultValue.slice(0, 120) + "…" : defaultValue}</span>
        </div>
      )}
    </div>
  );
}
