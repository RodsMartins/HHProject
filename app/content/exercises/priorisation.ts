import type { Exercise } from "../types";

export const priorisation: Exercise = {
  key: "priorisation",
  title: "Priorisation des tâches",
  theme: "#5B8C6E",
  duration: "5 min",
  featuredForHome: true,
  objective:
    "Classer tes tâches par priorité pour réduire la dispersion et passer à l'action sur ce qui compte vraiment.",
  rationale:
    "Sans priorités = dispersion + procrastination. Avec priorités = clarté + passage à l'action. Une priorisation simple aide à choisir par où commencer.",
  introItems: [
    {
      kind: "info",
      key: "principe",
      title: "Le principe",
      body:
        "Liste les tâches que tu dois faire ces prochains jours, puis classe chacune :\n\n• P1 → Urgent et important, à faire au plus vite\n• P2 → Moins urgent mais important\n• P3 → Optionnel\n\nTu pourras cocher chaque tâche au fur et à mesure qu'elle est faite.",
    },
  ],
  coreItems: [
    {
      kind: "task_list",
      key: "tasks",
    },
    {
      kind: "text",
      key: "premiere_action",
      prompt: "Quelle est la toute première action que tu vas faire maintenant ?",
      rows: 2,
    },
  ],
};
