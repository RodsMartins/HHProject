import type { Exercise } from "../types";

export const loving_kindness: Exercise = {
  key: "loving_kindness",
  title: "Méditation loving-kindness",
  theme: "#8A5E7A",
  duration: "5 min",
  featuredForHome: true,
  selfPracticeOption: true,
  objective:
    "La méditation de bienveillance (loving-kindness) cultive l'autocompassion et la bienveillance envers soi-même et envers les autres.",
  rationale:
    "Cette pratique réduit l'autocritique et la honte, qui sont souvent à la racine de la procrastination quand on protège son estime de soi en évitant les tâches.",
  introItems: [
    {
      kind: "info",
      key: "intro",
      body:
        "Cette méditation t'invite à porter un regard bienveillant sur toi-même, en commençant par te souhaiter du bien, puis en étendant cette bienveillance aux autres.",
    },
    {
      kind: "likert",
      key: "bienveillance_actuelle",
      prompt: "À quel point te sens-tu bienveillant·e envers toi-même en ce moment ?",
      scale: 4,
      labels: ["Pas du tout", "Énormément"],
    },
  ],
  coreItems: [
    {
      kind: "info",
      key: "prep",
      title: "Préparation",
      body:
        "1. Trouve un endroit calme.\n2. Assieds-toi confortablement, dos droit, mains sur les cuisses.\n3. Enclenche l'audio et ferme doucement les yeux.",
    },
    {
      kind: "audio",
      key: "audio_loving",
      title: "Loving-kindness (5 min)",
      audioKey: "m1_loving_kindness",
      durationS: 300,
    },
    {
      kind: "likert",
      key: "bienveillance_apres",
      prompt: "Et maintenant, comment te sens-tu envers toi-même ?",
      scale: 4,
      labels: ["Pas du tout", "Énormément"],
    },
    {
      kind: "text",
      key: "notes_libres",
      prompt: "Notes libres :",
      rows: 3,
    },
  ],
  references: ["https://doi.org/10.1093/clipsy.bph077"],
};
