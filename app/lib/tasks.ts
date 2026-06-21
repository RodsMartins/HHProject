import { db } from "./db";
import { participantTask } from "./schema";
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";

export type Priority = "P1" | "P2" | "P3";

export type Task = {
  id: string;
  text: string;
  priority: Priority;
  color: string | null;
  dueDate: Date | null;
  doneAt: Date | null;
  createdAt: Date;
};

const priorityOrder = sql`CASE priority WHEN 'P1' THEN 1 WHEN 'P2' THEN 2 WHEN 'P3' THEN 3 ELSE 4 END`;

export async function listActiveTasks(participantId: string): Promise<Task[]> {
  const rows = await db
    .select()
    .from(participantTask)
    .where(and(eq(participantTask.participantId, participantId), isNull(participantTask.doneAt)))
    .orderBy(priorityOrder, asc(participantTask.createdAt));
  return rows.map((r) => ({
    id: r.id,
    text: r.text,
    priority: r.priority as Priority,
    color: r.color ?? null,
    dueDate: r.dueDate as Date | null,
    doneAt: r.doneAt as Date | null,
    createdAt: r.createdAt as Date,
  }));
}

export async function listAllTasks(participantId: string): Promise<Task[]> {
  const rows = await db
    .select()
    .from(participantTask)
    .where(eq(participantTask.participantId, participantId))
    .orderBy(desc(participantTask.createdAt));
  return rows.map((r) => ({
    id: r.id,
    text: r.text,
    priority: r.priority as Priority,
    color: r.color ?? null,
    dueDate: r.dueDate as Date | null,
    doneAt: r.doneAt as Date | null,
    createdAt: r.createdAt as Date,
  }));
}
