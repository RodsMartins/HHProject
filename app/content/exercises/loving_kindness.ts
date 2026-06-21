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
        "Lorsque nous procrastinons ou rencontrons des difficultés dans nos études, nous avons souvent tendance à être très exigeants envers nous-mêmes. Nous pouvons nous critiquer, nous juger sévèrement ou avoir l'impression que nos erreurs définissent qui nous sommes.\n\nPourtant, la façon dont nous nous parlons influence notre motivation, notre bien-être et notre capacité à rebondir après un échec.\n\nAvant de commencer cette méditation, prends quelques instants pour réfléchir aux questions suivantes.",
    },
    {
      kind: "info",
      key: "mise_en_situation",
      title: "Questions de mise en situation",
      body:
        "Pense à une situation récente dans tes études où tu as procrastiné ou rencontré une difficulté.",
    },
    {
      kind: "text",
      key: "lk_situation",
      prompt: "Quelle situation te vient spontanément à l'esprit ?",
      rows: 3,
    },
    {
      kind: "checkbox",
      key: "lk_autoparole",
      prompt: "Lorsque tu penses à cette situation, comment as-tu tendance à te parler intérieurement ?",
      multiple: false,
      options: [
        { value: "comprehensif", label: "Je suis compréhensif·ve envers moi-même" },
        { value: "neutre", label: "Je suis plutôt neutre" },
        { value: "assez_critique", label: "Je suis assez critique envers moi-même" },
        { value: "tres_critique", label: "Je suis très critique envers moi-même" },
      ],
    },
    {
      kind: "checkbox",
      key: "lk_phrases",
      prompt: "Parmi les phrases suivantes, lesquelles ressemblent à ce que tu pourrais te dire ?",
      multiple: true,
      options: [
        { value: "nul", label: "« Je suis nul·le. »" },
        { value: "erreur", label: "« Je n'aurais pas dû faire cette erreur. »" },
        { value: "autres_mieux", label: "« Les autres y arrivent mieux que moi. »" },
        { value: "devrais_mieux", label: "« Je devrais être capable de faire mieux. »" },
        { value: "pas_hauteur", label: "« Si j'échoue, c'est que je ne suis pas à la hauteur. »" },
        { value: "aucune", label: "Aucune de ces réponses" },
      ],
    },
    {
      kind: "radio",
      key: "lk_ami",
      prompt:
        "Imagine maintenant qu'un ami proche vive exactement la même situation que toi. Lui parlerais-tu de la même manière que tu t'es parlé à toi-même ?",
      options: [
        { value: "oui", label: "Oui" },
        { value: "peut_etre", label: "Peut-être" },
        { value: "non", label: "Non" },
      ],
    },
    {
      kind: "text",
      key: "lk_ami_phrase",
      prompt: "Que lui dirais-tu plutôt ?",
      rows: 3,
    },
    {
      kind: "likert",
      key: "lk_valeur_resultats",
      prompt: "À quel point as-tu tendance à associer ta valeur personnelle à tes résultats scolaires ?",
      scale: 10,
      min: 0,
      labels: ["Pas du tout", "Énormément"],
    },
    {
      kind: "likert",
      key: "bienveillance_actuelle",
      prompt: "À quel point te sens-tu bienveillant·e envers toi-même en ce moment ?",
      scale: 4,
      labels: ["Pas du tout", "Énormément"],
    },
    {
      kind: "info",
      key: "transition",
      body:
        "Pendant les prochaines minutes, nous t'invitons à expérimenter une autre façon de te rapporter à toi-même : avec davantage de bienveillance, de compréhension et d'humanité, particulièrement dans les moments où tu as l'impression de ne pas être à la hauteur.",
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
