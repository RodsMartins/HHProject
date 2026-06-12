import type { Exercise } from "../types";

export const contrat_pensees: Exercise = {
  key: "contrat_pensees",
  title: "Contrat d'acceptation",
  theme: "#5C8A6B",
  duration: "5-10 min",
  featuredForHome: true,
  objective:
    "Formuler un contrat symbolique pour apprendre à accueillir les pensées négatives comme des pensées ou des signaux, sans les prendre automatiquement pour des vérités, afin d'avancer vers ce qui compte vraiment pour toi.",
  rationale:
    "La procrastination est souvent liée à certaines pensées difficiles : « je vais échouer », « je ne suis pas capable », « ça ne sert à rien », « je dois le faire parfaitement »…\n\nCes pensées peuvent être désagréables, mais elles ne sont pas forcément vraies. Elles peuvent simplement signaler une peur, une préoccupation, une valeur importante ou un besoin d'attention. Plutôt que de lutter contre elles ou d'attendre qu'elles disparaissent, tu peux apprendre à les reconnaître pour ce qu'elles sont : des pensées produites par ton esprit.\n\nLe « contrat d'acceptation » est une phrase symbolique qui relie : une pensée négative, une tâche à accomplir, et une valeur importante pour toi. Il ne s'agit pas de croire cette pensée, mais de lui faire une place sans la laisser décider à ta place.",
  introItems: [
    {
      kind: "info",
      key: "exemples",
      title: "Exemples",
      body:
        "« Je remarque la pensée que je vais échouer, sans la prendre pour une vérité, afin de pouvoir réviser pour mon examen et ainsi tendre vers l'indépendance et la réussite. »\n\n« Je remarque la pensée que je ne suis pas assez compétent·e, sans la laisser me définir, afin de pouvoir participer à un travail de groupe et ainsi tendre vers la collaboration et l'apprentissage. »\n\n« Je remarque la pensée que je dois tout faire parfaitement, sans attendre qu'elle disparaisse, afin de pouvoir commencer mes exercices et ainsi tendre vers la persévérance. »",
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
      variant: "pensees",
    },
  ],
  references: ["https://doi.org/10.1016/j.jcbs.2019.07.007"],
};
