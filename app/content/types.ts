export type LikertItem = {
  kind: "likert";
  key: string;
  prompt: string;
  /** Borne haute de l'échelle (ex. 4, 5, ou 10). */
  scale: number;
  /** Borne basse (défaut 1 ; mettre 0 pour une échelle 0–10). */
  min?: number;
  labels: [string, string];
};

export type CheckboxOption = { value: string; label: string };
export type CheckboxItem = {
  kind: "checkbox";
  key: string;
  prompt: string;
  options: CheckboxOption[];
  min?: number;
  max?: number;
  allowOther?: boolean;
  /** When false, behaves as single-select (radio-style). Default true. */
  multiple?: boolean;
};

export type RadioItem = {
  kind: "radio";
  key: string;
  prompt: string;
  options: CheckboxOption[];
};

export type FreeTextItem = {
  kind: "text";
  key: string;
  prompt: string;
  rows?: number;
  placeholder?: string;
  /** Optional countdown timer. Soft expiry — text remains editable after time's up. */
  timer?: { defaultMin: number; choices: number[] };
};

export type AudioItem = {
  kind: "audio";
  key: string;
  title: string;
  audioKey: string;
  durationS?: number;
  body?: string;
};

export type InfoItem = {
  kind: "info";
  key: string;
  title?: string;
  body: string;
};

export type TwoAxisItem = {
  kind: "two_axis";
  key: string;
  prompt: string;
  xLabel: [string, string];
  yLabel: [string, string];
  items: { id: string; label: string }[];
};

export type PomodoroTimerItem = {
  kind: "pomodoro_timer";
  key: string;
  /** Duration in minutes. Default 25. */
  durationMin?: number;
  /** Optional break duration. */
  breakMin?: number;
};

export type ContractFormItem = {
  kind: "contract_form";
  key: string;
  /** "emotions" (défaut) = contrat d'acceptation des émotions ; "pensees" = contrat d'acceptation des pensées. */
  variant?: "emotions" | "pensees";
};

export type TaskListItem = {
  kind: "task_list";
  key: string;
};

/** Coupure de page à l'intérieur d'une section (les items avant = page 1, après = page 2). */
export type StepBreakItem = {
  kind: "step_break";
  key: string;
};

export type Item =
  | LikertItem
  | CheckboxItem
  | RadioItem
  | FreeTextItem
  | AudioItem
  | InfoItem
  | TwoAxisItem
  | PomodoroTimerItem
  | ContractFormItem
  | TaskListItem
  | StepBreakItem;

export type ExerciseSection = "intro" | "core";

export type Exercise = {
  key: string;
  title: string;
  theme: string;
  category?: string;
  objective: string;
  rationale: string;
  introItems: Item[];
  coreItems: Item[];
  /** Whether the core is meant to be redone (shown on home as featured). */
  featuredForHome: boolean;
  /** If true, from the 2nd practice on, offer "méditer à ma façon" (hides audio). */
  selfPracticeOption?: boolean;
  /** Suggested daily duration label, e.g. "3 min". */
  duration?: string;
  references?: string[];
};

export type ProfileKey = "camille" | "alex" | "sarah" | "julien" | "thomas";

export type Profile = {
  key: ProfileKey;
  name: string;
  tagline: string;
  description: string;
  accent: string;
  exercises: string[];
};

export type BaselineSection = {
  key: string;
  title?: string;
  intro?: string;
  items: Item[];
};
