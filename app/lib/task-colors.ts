// Palette de couleurs de tâches — teintes naturelles/feutrées, cohérentes avec l'app.
export const TASK_COLORS: { value: string; label: string }[] = [
  { value: "#5B8C6E", label: "Vert sauge" },
  { value: "#6B8CA8", label: "Bleu ardoise" },
  { value: "#9C7AA8", label: "Mauve" },
  { value: "#C99B5B", label: "Ambre" },
  { value: "#B5765B", label: "Terracotta" },
  { value: "#8A9A5B", label: "Olive" },
  { value: "#B07A86", label: "Bois de rose" },
  { value: "#94A3B8", label: "Gris" },
];

export const TASK_COLOR_VALUES = TASK_COLORS.map((c) => c.value);

export function isTaskColor(v: unknown): v is string {
  return typeof v === "string" && TASK_COLOR_VALUES.includes(v);
}
