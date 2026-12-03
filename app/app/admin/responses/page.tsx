import Link from "next/link";
import { requireSession } from "@/lib/session";
import { db } from "@/lib/db";
import { response, participant } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";

export default async function ResponsesPage() {
  await requireSession();
  const rows = await db
    .select({
      id: response.id,
      questionKey: response.questionKey,
      moduleKey: response.moduleKey,
      attemptN: response.attemptN,
      answer: response.answer,
      createdAt: response.createdAt,
      participantId: response.participantId,
      participantCode: participant.code,
    })
    .from(response)
    .leftJoin(participant, eq(participant.id, response.participantId))
    .orderBy(desc(response.createdAt))
    .limit(500);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="font-serif text-2xl text-slate-900">Réponses</h1>
        <Link href="/admin/export/responses.csv" className="text-sm text-[var(--primary)] hover:underline">
          Télécharger CSV ↓
        </Link>
      </div>
      <div className="rounded-2xl border border-[var(--border)] bg-white overflow-x-auto">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Quand</th>
              <th>Participant</th>
              <th>Question</th>
              <th>Module</th>
              <th>Tentative</th>
              <th>Réponse</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="font-mono text-xs">{r.createdAt?.toISOString().slice(0, 16).replace("T", " ")}</td>
                <td>
                  <Link href={`/admin/participants/${r.participantId}`} className="font-mono text-[var(--primary)] hover:underline">
                    {r.participantCode}
                  </Link>
                </td>
                <td>{r.questionKey}</td>
                <td>{r.moduleKey ?? "—"}</td>
                <td>{r.attemptN}</td>
                <td><pre className="max-w-xl whitespace-pre-wrap text-xs text-slate-600">{JSON.stringify(r.answer)}</pre></td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={6} className="text-center text-slate-500 py-8">Aucune réponse encore.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
