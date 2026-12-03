import Link from "next/link";
import { requireSession } from "@/lib/session";
import { db } from "@/lib/db";
import { eventLog, participant } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

function pageLabel(path: string): string {
  const m = path.replace(/^\/s\/[^/]+/, "") || "/";
  if (m === "/") return "Page d'accueil du lien (bienvenue / reconnexion)";
  if (m.startsWith("/accueil")) return "Accueil";
  if (m.startsWith("/baseline")) return "Questionnaire (baseline)";
  if (m.startsWith("/sous-objectifs")) return "Sous-objectifs";
  if (m.startsWith("/profil-second")) return "Essayer un autre profil";
  if (m.startsWith("/profil")) return "Choix du profil";
  if (m.startsWith("/bilan")) return "Bilan";
  if (m.startsWith("/historique")) return "Ma progression";
  if (m.startsWith("/contrats")) return "Contrats";
  const ex = m.match(/^\/exercice\/([^/]+)(?:\/(intro|core))?/);
  if (ex) return `Exercice : ${ex[1]}${ex[2] ? ` — ${ex[2] === "core" ? "pratique" : "intro"}` : ""}`;
  return m;
}

const fmt = (d: Date) =>
  d.toLocaleString("fr-CH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function ActivitePage() {
  await requireSession();
  // Dernières vues de page, jointes au participant (non archivé), récentes d'abord.
  const rows = await db
    .select({
      id: eventLog.id,
      pid: participant.id,
      code: participant.code,
      label: participant.label,
      meta: eventLog.meta,
      createdAt: eventLog.createdAt,
    })
    .from(eventLog)
    .innerJoin(participant, eq(participant.id, eventLog.participantId))
    .where(eq(eventLog.kind, "page_view"))
    .orderBy(desc(eventLog.createdAt))
    .limit(2000);

  // Regrouper par participant.
  type Visit = { id: number; path: string; at: Date };
  const byParticipant = new Map<
    string,
    { pid: string; code: string; label: string | null; visits: Visit[] }
  >();
  for (const r of rows) {
    const path = (r.meta as { path?: string } | null)?.path ?? "?";
    const g = byParticipant.get(r.pid) ?? { pid: r.pid, code: r.code, label: r.label, visits: [] };
    g.visits.push({ id: r.id, path, at: r.createdAt as Date });
    byParticipant.set(r.pid, g);
  }
  // Trier les participants par activité la plus récente.
  const groups = [...byParticipant.values()].sort(
    (a, b) => (b.visits[0]?.at.getTime() ?? 0) - (a.visits[0]?.at.getTime() ?? 0),
  );

  return (
    <div>
      <h1 className="font-serif text-2xl text-slate-900 mb-1">Activité</h1>
      <p className="text-sm text-slate-500 mb-6 max-w-2xl">
        Pages visitées par chaque participant et à quelle heure. Les participants les plus récemment
        actifs apparaissent en premier (jusqu&apos;aux 2000 dernières vues).
      </p>

      {groups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-white p-8 text-center text-slate-500">
          Aucune activité enregistrée pour l&apos;instant.
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map((g) => (
            <details key={g.pid} className="rounded-2xl border border-[var(--border)] bg-white overflow-hidden">
              <summary className="cursor-pointer list-none px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50">
                <span>
                  <Link href={`/admin/participants/${g.pid}`} className="text-[var(--primary)] hover:underline">
                    {g.label ? <span className="text-slate-800">{g.label}</span> : <span className="text-amber-700">sans prénom</span>}
                    <span className="ml-2 font-mono text-xs text-slate-400">{g.code}</span>
                  </Link>
                </span>
                <span className="text-xs text-slate-500">
                  {g.visits.length} vue{g.visits.length > 1 ? "s" : ""} · dernière {fmt(g.visits[0].at)}
                </span>
              </summary>
              <table className="adm-table">
                <thead>
                  <tr><th className="w-40">Quand</th><th>Page</th></tr>
                </thead>
                <tbody>
                  {g.visits.map((v) => (
                    <tr key={v.id}>
                      <td className="font-mono text-xs text-slate-500 whitespace-nowrap">{fmt(v.at)}</td>
                      <td>{pageLabel(v.path)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
