import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  jsonb,
  bigserial,
  uniqueIndex,
  index,
  boolean,
  customType,
} from "drizzle-orm/pg-core";

const citext = customType<{ data: string; driverData: string }>({
  dataType() {
    return "citext";
  },
});

export const adminUser = pgTable("admin_user", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: citext("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const adminSession = pgTable("admin_session", {
  id: text("id").primaryKey(),
  adminUserId: uuid("admin_user_id")
    .notNull()
    .references(() => adminUser.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const participant = pgTable("participant", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  label: text("label"),
  profileKey: text("profile_key"),
  consentAt: timestamp("consent_at", { withTimezone: true }),
  baselineDoneAt: timestamp("baseline_done_at", { withTimezone: true }),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).defaultNow(),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
  profileChosenAt: timestamp("profile_chosen_at", { withTimezone: true }),
  notes: text("notes"),
  passwordHash: text("password_hash"),
  mustChangePassword: boolean("must_change_password").notNull().default(false),
  subObjectivesDoneAt: timestamp("sub_objectives_done_at", { withTimezone: true }),
});

export const participantSession = pgTable("participant_session", {
  id: text("id").primaryKey(),
  participantId: uuid("participant_id")
    .notNull()
    .references(() => participant.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const adminPushSubscription = pgTable(
  "admin_push_subscription",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    adminUserId: uuid("admin_user_id")
      .notNull()
      .references(() => adminUser.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull(),
    keys: jsonb("keys").notNull(),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    lastOkAt: timestamp("last_ok_at", { withTimezone: true }),
    failedAt: timestamp("failed_at", { withTimezone: true }),
  },
  (t) => ({
    uniq: uniqueIndex("admin_push_sub_unique").on(t.adminUserId, t.endpoint),
  })
);

export const participantArtifact = pgTable("participant_artifact", {
  id: uuid("id").primaryKey().defaultRandom(),
  participantId: uuid("participant_id")
    .notNull()
    .references(() => participant.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  payload: jsonb("payload").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
});

export const customExercise = pgTable("custom_exercise", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  spec: jsonb("spec").notNull(),
  profileKeys: text("profile_keys").array().default([]),
  featured: boolean("featured").default(false),
  ordering: integer("ordering").default(0),
  enabled: boolean("enabled").default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const contentOverride = pgTable("content_override", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  scope: text("scope").notNull(),
  scopeKey: text("scope_key").notNull(),
  field: text("field").notNull(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  updatedBy: uuid("updated_by").references(() => adminUser.id, { onDelete: "set null" }),
}, (t) => ({
  uniq: uniqueIndex("content_override_unique").on(t.scope, t.scopeKey, t.field),
}));

export const response = pgTable(
  "response",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    participantId: uuid("participant_id")
      .notNull()
      .references(() => participant.id, { onDelete: "cascade" }),
    questionKey: text("question_key").notNull(),
    moduleKey: text("module_key"),
    attemptN: integer("attempt_n").notNull().default(1),
    answer: jsonb("answer").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (t) => ({
    uniq: uniqueIndex("response_unique").on(t.participantId, t.questionKey, t.attemptN),
    byParticipant: index("response_participant_idx").on(t.participantId, t.questionKey),
  })
);

export const exerciseAttempt = pgTable("exercise_attempt", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  participantId: uuid("participant_id")
    .notNull()
    .references(() => participant.id, { onDelete: "cascade" }),
  moduleKey: text("module_key").notNull(),
  exerciseKey: text("exercise_key").notNull(),
  sectionKey: text("section_key"),
  payload: jsonb("payload").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const audioAsset = pgTable("audio_asset", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  filename: text("filename").notNull(),
  mime: text("mime").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  uploadedBy: uuid("uploaded_by").references(() => adminUser.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const eventLog = pgTable("event_log", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  participantId: uuid("participant_id").references(() => participant.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  meta: jsonb("meta").default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const pushSubscription = pgTable("push_subscription", {
  id: uuid("id").primaryKey().defaultRandom(),
  participantId: uuid("participant_id")
    .notNull()
    .references(() => participant.id, { onDelete: "cascade" }),
  endpoint: text("endpoint").notNull(),
  keys: jsonb("keys").notNull(),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  lastOkAt: timestamp("last_ok_at", { withTimezone: true }),
  failedAt: timestamp("failed_at", { withTimezone: true }),
});

export const notificationLog = pgTable("notification_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  participantId: uuid("participant_id")
    .notNull()
    .references(() => participant.id, { onDelete: "cascade" }),
  scheduleId: uuid("schedule_id"),
  exerciseKey: text("exercise_key"),
  forDate: timestamp("for_date", { mode: "date" }).notNull(),
  sentAt: timestamp("sent_at", { withTimezone: true }).defaultNow(),
  delivered: boolean("delivered").default(false),
  clickedAt: timestamp("clicked_at", { withTimezone: true }),
  status: text("status").default("sent"),
});

export const practiceSchedule = pgTable("practice_schedule", {
  id: uuid("id").primaryKey().defaultRandom(),
  participantId: uuid("participant_id")
    .notNull()
    .references(() => participant.id, { onDelete: "cascade" }),
  exerciseKey: text("exercise_key").notNull(),
  frequency: text("frequency").notNull(),
  timeOfDay: text("time_of_day").notNull(),
  daysOfWeek: integer("days_of_week").array().default([]),
  startsAt: timestamp("starts_at", { mode: "date" }),
  notes: text("notes"),
  pausedAt: timestamp("paused_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const participantTask = pgTable("participant_task", {
  id: uuid("id").primaryKey().defaultRandom(),
  participantId: uuid("participant_id")
    .notNull()
    .references(() => participant.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  priority: text("priority").notNull().default("P2"),
  color: text("color"),
  dueDate: timestamp("due_date", { mode: "date" }),
  doneAt: timestamp("done_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const surveyInvitation = pgTable("survey_invitation", {
  id: uuid("id").primaryKey().defaultRandom(),
  token: text("token").notNull().unique(),
  label: text("label"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  archivedAt: timestamp("archived_at", { withTimezone: true }),
});

export const surveyResponse = pgTable("survey_response", {
  id: uuid("id").primaryKey().defaultRandom(),
  invitationId: uuid("invitation_id")
    .notNull()
    .unique()
    .references(() => surveyInvitation.id, { onDelete: "cascade" }),
  submittedAt: timestamp("submitted_at", { withTimezone: true }).defaultNow(),
  prelimUsedSimilar: boolean("prelim_used_similar").notNull(),
  prelimFunctions: text("prelim_functions"),
  prelimHelped: text("prelim_helped"),
  q1: integer("q1").notNull(),
  q2: integer("q2").notNull(),
  q3: integer("q3").notNull(),
  q4: integer("q4").notNull(),
  q5: integer("q5").notNull(),
  q6: integer("q6").notNull(),
  q7: integer("q7").notNull(),
  q8: integer("q8").notNull(),
  q9: integer("q9").notNull(),
  q10: integer("q10").notNull(),
  q11: integer("q11").notNull(),
  q12: integer("q12").notNull(),
  q13: integer("q13").notNull(),
  q14: integer("q14").notNull(),
  q15: integer("q15").notNull(),
  q16: integer("q16").notNull(),
  q17: integer("q17").notNull(),
  q18: integer("q18").notNull(),
  q19: integer("q19").notNull(),
  q20: integer("q20").notNull(),
  q7Comment: text("q7_comment"),
  q13Comment: text("q13_comment"),
  f1: integer("f1").notNull(),
  f2: integer("f2").notNull(),
  f3: integer("f3").notNull(),
  f4: integer("f4").notNull(),
  f5: integer("f5").notNull(),
  f6: integer("f6").notNull(),
  fComment: text("f_comment"),
  q21Suggestions: text("q21_suggestions"),
  comments: jsonb("comments").notNull().default({}),
});

export type Participant = typeof participant.$inferSelect;
export type SurveyInvitation = typeof surveyInvitation.$inferSelect;
export type SurveyResponse = typeof surveyResponse.$inferSelect;
export type AdminUser = typeof adminUser.$inferSelect;
export type AudioAsset = typeof audioAsset.$inferSelect;
