import type { Exercise } from "../types";

export const defusion: Exercise = {
  key: "defusion",
  title: "Défusion cognitive",
  theme: "#5C8A6B",
  duration: "5 min",
  featuredForHome: true,
  objective:
    "Prendre du recul sur ses pensées, pour ne plus les subir.",
  rationale:
    "Les techniques de défusion cognitive réduisent la crédibilité et l'impact émotionnel des pensées négatives en modifiant la manière dont on s'y rapporte, plutôt que leur contenu.",
  introItems: [
    {
      kind: "info",
      key: "intro",
      body:
        "Notre esprit produit en permanence des pensées. Quand on s'identifie à elles (« je suis nul »), elles dirigent nos comportements. La défusion permet de les voir comme des pensées, pas comme des vérités.",
    },
  ],
  coreItems: [
    {
      kind: "text",
      key: "pensee_recurrente",
      prompt: "Identifie une pensée négative récurrente liée à ta capacité académique :",
      rows: 3,
      placeholder: "Ex: « Je ne vais pas y arriver », « Je suis nul à ça »…",
    },
    {
      kind: "likert",
      key: "impact_pensee",
      prompt: "À quel point cette pensée influence-t-elle tes comportements ?",
      scale: 4,
      labels: ["Pas du tout", "Énormément"],
    },
    {
      kind: "step_break",
      key: "etape_2",
    },
    {
      kind: "info",
      key: "technique_1",
      title: "1. Reformuler",
      body:
        "Reprends ta pensée négative. Dis-toi :\n\n« J'ai la pensée que… »\npuis « Je suis en train de penser que… »\n\nDans la première formulation, la pensée semble être une vérité. Dans la seconde, tu peux t'en distancier et la voir comme une création de ton esprit, pas comme la réalité.",
    },
    {
      kind: "text",
      key: "reformulation",
      prompt: "Écris ta pensée reformulée :",
      rows: 2,
    },
    {
      kind: "info",
      key: "technique_2",
      title: "2. Remercier",
      body:
        "Cette pensée négative est, d'une certaine manière, une capacité adaptative — nous sommes programmés pour éviter les dangers. Plutôt que de t'en vouloir, remercie ton esprit.",
    },
    {
      kind: "text",
      key: "remerciement",
      prompt: "Formule un remerciement :",
      rows: 2,
      placeholder: "Merci, esprit, pour…",
    },
    {
      kind: "likert",
      key: "impact_apres",
      prompt: "À quel point la pensée t'influence-t-elle maintenant ?",
      scale: 4,
      labels: ["Pas du tout", "Énormément"],
    },
    {
      kind: "likert",
      key: "comprehension_pensee",
      prompt: "As-tu l'impression d'avoir compris la signification derrière cette pensée négative ?",
      scale: 4,
      labels: ["Pas du tout", "Tout à fait"],
    },
    {
      kind: "text",
      key: "signification_pensee",
      prompt: "Si oui, quelle serait-elle ?",
      rows: 2,
    },
  ],
  references: ["https://doi.org/10.1016/j.brat.2003.10.008"],
};
