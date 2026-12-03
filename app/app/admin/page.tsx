import { db } from "@/lib/db";
import { requireSession } from "@/lib/session";
import { participant, exerciseAttempt, response } from "@/lib/schema";
import { sql } from "drizzle-orm";

export default async function AdminDashboard() {
  await requireSession();
  const [pCount] = await db.select({ n: sql<number>`count(*)::int` }).from(participant);
  const [aCount] = await db.select({ n: sql<number>`count(*)::int` }).from(exerciseAttempt);
  const [rCount] = await db.select({ n: sql<number>`count(*)::int` }).from(response);
  const [active7d] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(participant)
    .where(sql`last_seen_at > now() - interval '7 days'`);

  const tiles = [
    { label: "Participants", value: pCount?.n ?? 0 },
    { label: "Actifs 7j", value: active7d?.n ?? 0 },
    { label: "Réponses", value: rCount?.n ?? 0 },
    { label: "Exercices complétés", value: aCount?.n ?? 0 },
  ];
  return (
    <div>
      <h1 className="font-serif text-2xl text-slate-900 mb-4">Tableau de bord</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl border border-[var(--border)] bg-white p-4">
            <div className="text-xs uppercase tracking-wide text-slate-500">{t.label}</div>
            <div className="text-3xl font-serif text-slate-900 mt-1">{t.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
