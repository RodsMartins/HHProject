import type { Exercise } from "../types";

export const contrat_acceptation: Exercise = {
  key: "contrat_acceptation",
  title: "Contrat d'acceptation",
  theme: "#B58F6B",
  duration: "5-10 min",
  featuredForHome: true,
  objective:
    "Formuler un contrat symbolique pour justifier l'acceptation de tes émotions difficiles afin d'avancer vers ce qui compte vraiment pour toi.",
  rationale:
    "La procrastination découle souvent de l'évitement émotionnel. Accepter ces émotions, plutôt que les fuir, libère l'énergie pour passer à l'action. Cet exercice est inspiré des thérapies d'acceptation (ACT).",
  introItems: [
    {
      kind: "info",
      key: "intro",
      body:
        "Quand tu procrastines, il y a souvent des émotions difficiles en arrière-plan : peur, anxiété, ennui, doute…\n\nPlutôt que de les fuir, tu peux les accepter comme partie du chemin. Le « contrat d'acceptation » est une phrase symbolique qui relie : tes émotions, les tâches à faire, et tes valeurs profondes.",
    },
    {
      kind: "info",
      key: "exemples",
      title: "Exemples",
      body:
        "« J'accepte de ressentir de la peur afin de pouvoir réussir mon examen et ainsi tendre vers l'indépendance et la réussite. »\n\n« J'accepte de ressentir de la tristesse afin de pouvoir collaborer dans un travail de groupe et ainsi tendre vers la résilience. »\n\n« J'accepte de ressentir de la colère afin de pouvoir terminer mes exercices et ainsi tendre vers la persévérance. »",
    },
  ],
  coreItems: [
    {
      kind: "info",
      key: "consigne",
      body:
        "Remplis les trois éléments de ton contrat. Quand tu valides, il s'affichera sur ta page d'accueil. Tu peux en créer jusqu'à 3.",
    },
    {
      kind: "contract_form",
      key: "contract_form",
    },
  ],
  references: ["https://doi.org/10.1016/j.jcbs.2019.07.007"],
};
