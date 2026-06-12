import type { Exercise } from "../types";

export const pomodoro: Exercise = {
  key: "pomodoro",
  title: "Pomodoro",
  theme: "#C99B5B",
  duration: "25 min",
  featuredForHome: true,
  objective:
    "Pratique d'une session de travail focalisée de 25 minutes, suivie d'une pause courte. Permet de débuter et soutenir l'attention sur une tâche.",
  rationale:
    "La méthode Pomodoro a fait ses preuves dans la littérature scientifique. Elle découpe le travail en blocs courts (25 min) avec une pause régulière, ce qui réduit la résistance à commencer et maintient la concentration.",
  introItems: [
    {
      kind: "info",
      key: "principe",
      title: "Le principe",
      body:
        "1. Choisis une tâche concrète.\n2. Lance un minuteur de 25 minutes.\n3. Travaille sans interruption pendant ce temps. Téléphone hors de portée.\n4. À la fin, prends 5 minutes de pause.\n5. Recommence si besoin.",
    },
    {
      kind: "info",
      key: "diagnostic_intro",
      title: "Avant de commencer : auto-diagnostic",
      body:
        "Mieux comprendre ta façon de procrastiner t'aidera à mieux te concentrer pendant un Pomodoro. Quelques questions courtes pour repérer ce qui te freine.",
    },
    {
      kind: "checkbox",
      key: "tache_repoussee",
      prompt: "Quelles tâches as-tu tendance à repousser le plus ?",
      options: [
        { value: "longues", label: "Les tâches longues" },
        { value: "flous", label: "Les tâches avec des objectifs flous" },
        { value: "difficiles", label: "Les tâches difficiles" },
        { value: "ennuyeuses", label: "Les tâches ennuyeuses" },
      ],
      multiple: true,
      allowOther: true,
    },
    {
      kind: "checkbox",
      key: "distractions",
      prompt: "Qu'est-ce qui te distrait dans ton environnement ? (2-3 principales)",
      options: [
        { value: "bruit", label: "Le bruit autour de moi" },
        { value: "personnes", label: "D'autres personnes" },
        { value: "telephone", label: "Mon téléphone" },
        { value: "pensees", label: "Des pensées envahissantes" },
        { value: "stress", label: "Le stress ou l'anxiété" },
        { value: "fatigue", label: "La fatigue" },
        { value: "environnement", label: "Mon environnement n'est pas adapté" },
      ],
      multiple: true,
      max: 3,
      allowOther: true,
    },
    {
      kind: "checkbox",
      key: "activites_substitution",
      prompt: "Quelles activités fais-tu à la place de travailler ?",
      options: [
        { value: "reseaux", label: "Scroller (TikTok, Instagram…)" },
        { value: "messages", label: "Répondre à des messages" },
        { value: "series", label: "Regarder des séries / films" },
        { value: "sport", label: "Faire du sport" },
        { value: "jeux", label: "Jeux vidéo" },
        { value: "musique", label: "Écouter de la musique" },
        { value: "menage", label: "Faire le ménage" },
        { value: "manger", label: "Manger" },
        { value: "siestes", label: "Faire des siestes" },
        { value: "autre_travail", label: "Commencer une tâche moins prioritaire" },
      ],
      multiple: true,
      allowOther: true,
    },
    {
      kind: "radio",
      key: "moment_procrastination",
      prompt: "À quel moment commences-tu généralement à procrastiner ?",
      options: [
        { value: "avant", label: "Avant même de commencer la tâche" },
        { value: "debut", label: "Après quelques minutes" },
        { value: "fatigue", label: "Quand la concentration faiblit" },
        { value: "sans_methode", label: "Quand je ne sais plus comment travailler efficacement" },
      ],
    },
    {
      kind: "info",
      key: "sport",
      title: "Formuler une bonne tâche : S.P.O.R.T.",
      body:
        "S — Spécifique : « Réviser le chapitre 3 » ✓ et non « Réviser » ✗\nP — Planifié : quand exactement ?\nO — Observable : tu peux voir si c'est fait.\nR — Réaliste : atteignable avec ton énergie.\nT — Temporel : durée définie.",
    },
    {
      kind: "info",
      key: "vers_pratique",
      body:
        "Tu as maintenant une meilleure vue sur ce qui te freine. Le Pomodoro va t'aider à passer à l'action malgré ces obstacles. Allons-y !",
    },
  ],
  coreItems: [
    {
      kind: "text",
      key: "tache",
      prompt: "Quelle tâche vas-tu attaquer pendant ce Pomodoro ?",
      rows: 3,
      placeholder: "Ex: Relire les slides de stats — chapitre 2",
    },
    {
      kind: "info",
      key: "sport_rappel",
      title: "En format S.P.O.R.T.",
      body:
        "S — Spécifique\n   « Réviser le chapitre 3 » ✓\n   « Réviser » ✗\n\nP — Planifié\n   Quand exactement ?\n\nO — Observable\n   Tu peux voir si c'est fait.\n\nR — Réaliste\n   Atteignable avec ton énergie.\n\nT — Temporel\n   Durée définie.",
    },
    {
      kind: "pomodoro_timer",
      key: "timer",
      durationMin: 25,
      breakMin: 5,
    },
    {
      kind: "likert",
      key: "concentration",
      prompt: "À quel point as-tu réussi à rester concentré·e ?",
      scale: 4,
      labels: ["Pas du tout", "Énormément"],
    },
    {
      kind: "text",
      key: "obstacles",
      prompt: "Quelles distractions ou pensées sont apparues ? (optionnel)",
      rows: 2,
    },
  ],
};
