import type { Exercise } from "../types";

export const exploration_valeurs: Exercise = {
  key: "exploration_valeurs",
  title: "Exploration de ses valeurs",
  theme: "#9C7AA8",
  duration: "5-10 min",
  featuredForHome: true,
  objective:
    "Réfléchir à ses valeurs personnelles afin de mieux comprendre ses objectifs et dans quelle mesure ses comportements sont cohérents avec la personne qu'on souhaite devenir.",
  rationale:
    "Réfléchir à ses valeurs permet de porter un regard différent sur ses objectifs académiques. Cela peut réduire la procrastination et renforcer la motivation.",
  introItems: [
    {
      kind: "info",
      key: "def_valeur",
      title: "Qu'est-ce qu'une valeur ?",
      body:
        "Une valeur peut être composée de plusieurs aspects :\n• Aspiration / priorité de vie\n• Compas de navigation morale\n• Une direction qui guide ses actions\n• Comportement / idée désirable et importante",
    },
    {
      kind: "checkbox",
      key: "familles_valeurs",
      prompt: "Quelles familles de valeurs te parlent le plus ?",
      options: [
        { value: "affirmation", label: "Affirmation de soi, courage, indépendance, excellence" },
        { value: "altruisme", label: "Altruisme, compassion, coopération, contribution" },
        { value: "aventure", label: "Aventure, créativité, ouverture d'esprit, plaisir" },
        { value: "equilibre", label: "Équilibre, respect et soin de soi" },
      ],
      allowOther: true,
      multiple: true,
    },
    {
      kind: "likert",
      key: "connaissance_valeurs",
      prompt: "À quel point penses-tu connaître tes valeurs ?",
      scale: 4,
      labels: ["Pas du tout", "Très bien"],
    },
  ],
  coreItems: [
    {
      kind: "info",
      key: "instructions",
      title: "Écriture libre",
      body:
        "Lance un minuteur entre 2 et 5 minutes. Pendant ce temps, écris librement en décrivant un futur idéal qui réaliserait tes aspirations ainsi que tes objectifs personnels et professionnels.",
    },
    {
      kind: "text",
      key: "futur_ideal",
      prompt: "Écris ton futur idéal :",
      rows: 8,
      placeholder: "Dans 5 ans, je vois…",
      timer: { defaultMin: 3, choices: [3, 4, 5] },
    },
    {
      kind: "text",
      key: "valeurs_qui_ressortent",
      prompt: "En relisant, quelles valeurs ressortent comme les plus importantes ?",
      rows: 3,
    },
    {
      kind: "text",
      key: "alignement_actuel",
      prompt: "Aujourd'hui, comment ces valeurs guident-elles tes actions ?",
      rows: 3,
    },
  ],
  references: ["https://doi.org/10.1037/xge0000050"],
};
