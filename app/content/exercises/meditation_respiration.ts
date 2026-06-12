import type { Exercise } from "../types";

export const meditation_respiration: Exercise = {
  key: "meditation_respiration",
  title: "Méditation de respiration",
  theme: "#4A6B7C",
  duration: "3 min",
  featuredForHome: true,
  selfPracticeOption: true,
  objective:
    "La pleine conscience consiste à canaliser son attention sur l'expérience mentale de l'instant présent, puis à adopter une attitude ouverte et acceptante face à cette expérience.",
  rationale:
    "La procrastination découle d'une difficulté à s'autoréguler, et la pleine conscience permet de travailler cette autorégulation. Plusieurs études prouvent que les exercices de pleine conscience peuvent diminuer la procrastination.",
  introItems: [
    {
      kind: "info",
      key: "intro_situation",
      body:
        "Pour se mettre en situation, on va te poser quelques questions sur ce que tu ressens dans les situations de procrastination. La démonstration de méditation qui va suivre simulera mieux son effet sur toi.",
    },
    {
      kind: "info",
      key: "remember_situation",
      title: "Observer ses sensations physiques",
      body:
        "Essaye de te remémorer une situation où tu devais te mettre au travail pour un devoir ou des révisions académiques.",
    },
    {
      kind: "checkbox",
      key: "sensations_corps",
      prompt: "Souviens-toi des sensations corporelles ressenties à ce moment :",
      options: [
        { value: "tensions", label: "Tensions (épaules, nuque…)" },
        { value: "boule_ventre", label: "Boule au ventre" },
        { value: "fatigue", label: "Fatigue / lourdeur" },
        { value: "agitation", label: "Agitation / nervosité" },
        { value: "coeur", label: "Cœur qui s'accélère" },
      ],
      allowOther: true,
      multiple: true,
    },
    {
      kind: "checkbox",
      key: "emotions_principales",
      prompt: "Quelle émotion y est liée ?",
      options: [
        { value: "stress", label: "Stress" },
        { value: "anxiete", label: "Anxiété" },
        { value: "ennui", label: "Ennui" },
        { value: "decouragement", label: "Découragement" },
        { value: "frustration", label: "Frustration" },
      ],
      allowOther: true,
      multiple: true,
    },
  ],
  coreItems: [
    {
      kind: "info",
      key: "prep",
      title: "Préparation",
      body:
        "1. Trouve un endroit calme où tu ne seras pas dérangé·e.\n2. Assieds-toi confortablement, le dos droit, les pieds posés à plat sur le sol. Pose tes mains sur tes cuisses.\n3. Enclenche l'audio et ferme doucement les yeux.",
    },
    {
      kind: "audio",
      key: "audio_respiration",
      title: "Respiration consciente (3 min)",
      audioKey: "m1_respiration",
      durationS: 180,
      body:
        "1. Concentre ton attention sur ta respiration. Ne cherche pas à la changer, observe-la simplement.\n\n2. Ressens l'air qui entre et sort de tes narines, le mouvement de ta poitrine, de ton abdomen.\n\n3. Lorsque ton esprit s'évade et que des pensées surgissent (ce qui est normal), ramène doucement ton attention sur la respiration et tes sensations corporelles.\n\n4. Fais preuve de bienveillance envers toi-même. Chaque fois que des pensées émergent, c'est une opportunité pour apprendre à revenir au moment présent.",
    },
    {
      kind: "likert",
      key: "ressenti_apres",
      prompt: "Comment t'es-tu senti·e après cette méditation ?",
      scale: 4,
      labels: ["Très mal", "Très bien"],
    },
    {
      kind: "text",
      key: "notes_libres",
      prompt: "Notes libres (optionnel) :",
      rows: 3,
      placeholder: "Sensations, prises de conscience, suggestions…",
    },
  ],
  references: ["https://doi.org/10.1016/j.lindif.2022.102244"],
};
