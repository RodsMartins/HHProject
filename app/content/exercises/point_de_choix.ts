import type { Exercise } from "../types";

// Le core de cet exercice utilise un composant dédié (PointDeChoixFlow) avec wizard 7-étapes,
// pas le rendu générique ExerciseScreen. Les items ci-dessous ne sont pas utilisés par le runner —
// ils sont conservés vides pour conformité au type Exercise.
export const point_de_choix: Exercise = {
  key: "point_de_choix",
  title: "Point de choix",
  theme: "#A88B6F",
  duration: "5-10 min",
  featuredForHome: true,
  objective:
    "Outil de prise de décision pour aligner tes actions avec tes valeurs. Face à une tâche difficile, ennuyeuse ou ambiguë, identifier les actions qui te rapprochent ou éloignent de ce qui compte.",
  rationale:
    "L'objectif n'est pas d'éliminer la procrastination, mais de développer ta capacité à choisir consciemment la direction que tu veux donner à ta vie — un petit pas à la fois, même avec l'inconfort présent.",
  introItems: [
    {
      kind: "info",
      key: "intro_explication",
      title: "Une route, deux directions",
      body:
        "Chaque fois qu'une tâche devient difficile, inconfortable ou stressante, tu arrives à un point de choix. À ce moment-là, plusieurs directions deviennent possibles.\n\nCet exercice ne sert pas à juger tes choix. Il sert à observer ce qui te rapproche — ou t'éloigne — de ce qui compte pour toi.",
    },
    {
      kind: "text",
      key: "valeurs_associees",
      prompt: "Quelles sont les valeurs liées à ce que tu cherches à accomplir académiquement ?",
      rows: 3,
      placeholder: "Apprentissage, autonomie, progression, créativité…",
    },
  ],
  coreItems: [
    // Géré par PointDeChoixFlow — pas via ExerciseScreen générique
  ],
};
