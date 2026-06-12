import { db } from "@/lib/db";
import { participant, response, exerciseAttempt } from "@/lib/schema";
import { eq, asc } from "drizzle-orm";
import { csvHeader, toCsvRow, csvResponse } from "@/lib/csv";
import { getSession } from "@/lib/session";
import { buildQuestionRegistry, findSpec, formatAnswerLabel, type QuestionSpec } from "@/lib/question-registry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const session = await getSession();
  if (!session) return new Response("unauthorized", { status: 401 });

  const { file } = await params;
  switch (file) {
    case "participants.csv":
      return participantsCsv();
    case "responses.csv":
      return responsesCsv();
    case "responses_wide.csv":
      return responsesWideCsv();
    case "attempts.csv":
      return attemptsCsv();
    case "exercise_responses_long.csv":
      return exerciseResponsesLongCsv();
    case "questions.csv":
      return questionsCsv();
    default:
      return new Response("not_found", { status: 404 });
  }
}

async function participantsCsv() {
  const rows = await db.select().from(participant).orderBy(asc(participant.createdAt));
  const cols = ["id", "code", "label", "profile_key", "consent_at", "baseline_done_at", "finished_at", "created_at", "last_seen_at", "archived_at", "notes"];
  let out = csvHeader(cols);
  for (const r of rows) {
    out += toCsvRow([r.id, r.code, r.label, r.profileKey, r.consentAt, r.baselineDoneAt, r.finishedAt, r.createdAt, r.lastSeenAt, r.archivedAt, r.notes]);
  }
  return csvResponse("participants.csv", out);
}

async function responsesCsv() {
  const registry = await buildQuestionRegistry();
  const rows = await db
    .select({
      id: response.id,
      code: participant.code,
      profile_key: participant.profileKey,
      module_key: response.moduleKey,
      question_key: response.questionKey,
      attempt_n: response.attemptN,
      answer: response.answer,
      created_at: response.createdAt,
    })
    .from(response)
    .leftJoin(participant, eq(participant.id, response.participantId))
    .orderBy(asc(response.createdAt));
  const cols = ["id", "code", "profile_key", "module_key", "question_key", "question_text", "item_kind", "attempt_n", "answer", "answer_label", "created_at"];
  let out = csvHeader(cols);
  for (const r of rows) {
    const spec = findSpec(registry, r.question_key, r.module_key);
    out += toCsvRow([
      r.id,
      r.code,
      r.profile_key,
      r.module_key,
      r.question_key,
      spec?.prompt ?? "",
      spec?.kind ?? "",
      r.attempt_n,
      r.answer,
      formatAnswerLabel(spec, r.answer),
      r.created_at,
    ]);
  }
  return csvResponse("responses.csv", out);
}

async function responsesWideCsv() {
  const registry = await buildQuestionRegistry();
  const rows = await db
    .select({
      code: participant.code,
      profile_key: participant.profileKey,
      module_key: response.moduleKey,
      question_key: response.questionKey,
      attempt_n: response.attemptN,
      answer: response.answer,
    })
    .from(response)
    .leftJoin(participant, eq(participant.id, response.participantId))
    .orderBy(asc(response.attemptN));

  const byParticipant = new Map<string, { profile_key: string | null; lastAttempt: Map<string, { raw: unknown; spec: QuestionSpec | undefined }> }>();
  const questions = new Set<string>();
  for (const r of rows) {
    if (!r.code) continue;
    questions.add(r.question_key);
    if (!byParticipant.has(r.code)) byParticipant.set(r.code, { profile_key: r.profile_key, lastAttempt: new Map() });
    const entry = byParticipant.get(r.code)!;
    const spec = findSpec(registry, r.question_key, r.module_key);
    entry.lastAttempt.set(r.question_key, { raw: r.answer, spec });
  }
  const qList = [...questions].sort();
  const cols = ["code", "profile_key", ...qList];
  let out = csvHeader(cols);
  for (const [code, entry] of byParticipant) {
    const row: unknown[] = [code, entry.profile_key];
    for (const q of qList) {
      const cell = entry.lastAttempt.get(q);
      if (!cell) {
        row.push("");
      } else if (cell.spec?.kind === "likert" && typeof cell.raw === "number") {
        row.push(cell.raw);
      } else {
        row.push(formatAnswerLabel(cell.spec, cell.raw));
      }
    }
    out += toCsvRow(row);
  }
  return csvResponse("responses_wide.csv", out);
}

async function attemptsCsv() {
  const rows = await db
    .select({
      id: exerciseAttempt.id,
      code: participant.code,
      profile_key: participant.profileKey,
      exercise_key: exerciseAttempt.moduleKey,
      section_key: exerciseAttempt.sectionKey,
      payload: exerciseAttempt.payload,
      created_at: exerciseAttempt.createdAt,
    })
    .from(exerciseAttempt)
    .leftJoin(participant, eq(participant.id, exerciseAttempt.participantId))
    .orderBy(asc(exerciseAttempt.createdAt));
  const cols = ["id", "code", "profile_key", "exercise_key", "section_key", "payload", "created_at"];
  let out = csvHeader(cols);
  for (const r of rows) {
    out += toCsvRow([r.id, r.code, r.profile_key, r.exercise_key, r.section_key, r.payload, r.created_at]);
  }
  return csvResponse("attempts.csv", out);
}

async function exerciseResponsesLongCsv() {
  const registry = await buildQuestionRegistry();
  const rows = await db
    .select({
      attempt_id: exerciseAttempt.id,
      code: participant.code,
      profile_key: participant.profileKey,
      exercise_key: exerciseAttempt.moduleKey,
      section_key: exerciseAttempt.sectionKey,
      payload: exerciseAttempt.payload,
      created_at: exerciseAttempt.createdAt,
    })
    .from(exerciseAttempt)
    .leftJoin(participant, eq(participant.id, exerciseAttempt.participantId))
    .orderBy(asc(exerciseAttempt.createdAt));
  const cols = [
    "attempt_id",
    "code",
    "profile_key",
    "exercise_key",
    "section_key",
    "question_key",
    "question_text",
    "item_kind",
    "answer",
    "answer_label",
    "answer_numeric",
    "created_at",
  ];
  let out = csvHeader(cols);
  for (const r of rows) {
    const payload = (r.payload ?? {}) as Record<string, unknown>;
    for (const [qk, val] of Object.entries(payload)) {
      const spec = findSpec(registry, qk, r.exercise_key);
      const numeric = spec?.kind === "likert" && typeof val === "number" ? val : "";
      out += toCsvRow([
        r.attempt_id,
        r.code,
        r.profile_key,
        r.exercise_key,
        r.section_key,
        qk,
        spec?.prompt ?? "",
        spec?.kind ?? "",
        val,
        formatAnswerLabel(spec, val),
        numeric,
        r.created_at,
      ]);
    }
  }
  return csvResponse("exercise_responses_long.csv", out);
}

async function questionsCsv() {
  const registry = await buildQuestionRegistry();
  const cols = ["scope", "exercise_key", "section_key", "question_key", "kind", "prompt", "scale", "label_min", "label_max", "options"];
  let out = csvHeader(cols);
  for (const s of registry.all) {
    const opts = s.options
      ? [...s.options.entries()].map(([v, l]) => `${v}=${l}`).join(" | ")
      : "";
    out += toCsvRow([
      s.scope,
      s.exerciseKey,
      s.sectionKey,
      s.itemKey,
      s.kind,
      s.prompt,
      s.scale ?? "",
      s.labels?.[0] ?? "",
      s.labels?.[1] ?? "",
      opts,
    ]);
  }
  return csvResponse("questions.csv", out);
}
