import type { BaselineSection } from "./types";

const likertLabels: [string, string] = ["Pas du tout", "Énormément"];

export const baseline: BaselineSection[] = [
  {
    key: "infos_generales",
    title: "Quelques informations sur toi",
    intro: "Avant de commencer, quelques questions rapides pour mieux te connaître.",
    items: [
      {
        kind: "text",
        key: "demo_age",
        prompt: "Quel âge as-tu ?",
        placeholder: "Ex : 21",
      },
      {
        kind: "radio",
        key: "demo_sexe",
        prompt: "Sexe",
        options: [
          { value: "h", label: "Homme" },
          { value: "f", label: "Femme" },
          { value: "autre", label: "Autre" },
        ],
      },
      {
        kind: "text",
        key: "demo_etablissement",
        prompt: "Dans quel établissement étudies-tu ?",
        placeholder: "Ex : Université de Genève",
      },
      {
        kind: "text",
        key: "demo_filiere",
        prompt: "Quelle filière / quel programme ?",
        placeholder: "Ex : Bachelor en psychologie",
      },
      {
        kind: "text",
        key: "demo_annee",
        prompt: "En quelle année es-tu ?",
        placeholder: "Ex : 2e année de bachelor",
      },
      {
        kind: "radio",
        key: "demo_travail",
        prompt: "As-tu un travail à côté de tes études ?",
        options: [
          { value: "oui", label: "Oui" },
          { value: "non", label: "Non" },
        ],
      },
      {
        kind: "radio",
        key: "demo_logement",
        prompt: "Quelle est ta situation de logement ? Avec qui vis-tu ?",
        options: [
          { value: "parents", label: "Chez mes parents" },
          { value: "seul", label: "Seul·e" },
          { value: "colocs", label: "Avec des colocataires" },
          { value: "partenaire", label: "Avec mon/ma partenaire" },
        ],
      },
      {
        kind: "radio",
        key: "demo_lieux",
        prompt: "As-tu des lieux habituels pour travailler ?",
        options: [
          { value: "oui", label: "Oui" },
          { value: "non", label: "Non" },
        ],
      },
      {
        kind: "text",
        key: "demo_lieux_precise",
        prompt: "Si oui, lesquels ?",
        placeholder: "Ex : bibliothèque, chez moi… (ou « aucun »)",
      },
      {
        kind: "likert",
        key: "demo_satisfaction",
        prompt: "À quel point es-tu satisfait·e de tes résultats académiques ?",
        scale: 5,
        labels: ["Peu satisfait·e", "Très satisfait·e"],
      },
      {
        kind: "radio",
        key: "demo_redouble",
        prompt: "As-tu déjà redoublé ou raté un semestre ?",
        options: [
          { value: "oui", label: "Oui" },
          { value: "non", label: "Non" },
        ],
      },
    ],
  },
  {
    key: "objectif",
    title: "Votre objectif",
    items: [
      {
        kind: "info",
        key: "obj_intro",
        body:
          "Avant de commencer, choisissez un objectif concret que vous aimeriez atteindre ces prochaines semaines dans vos études.\n\nQuelques exemples :\n• Terminer un travail une semaine avant la date limite\n• Étudier 3 fois par semaine plutôt que seulement avant les examens\n• Faire des séances de travail de 25 minutes sans consulter mon téléphone\n• Planifier le travail de ma semaine chaque dimanche soir\n• Faire un résumé après chaque cours",
      },
      {
        kind: "text",
        key: "objectif_personnel",
        prompt: "Mon objectif :",
        rows: 4,
        placeholder: "Écrivez votre objectif ici…",
      },
    ],
  },
  {
    key: "impact",
    title: "Impact de la procrastination",
    intro:
      "Selon de nombreuses études scientifiques, la procrastination académique a un fort impact sur différents aspects de notre vie. Sur quels éléments sentez-vous majoritairement cet effet ?",
    items: [
      {
        kind: "checkbox",
        key: "impact_domaines",
        prompt: "Sélectionnez les domaines concernés :",
        options: [
          { value: "stress", label: "Niveau de stress" },
          { value: "bien_etre", label: "Bien-être mental et physique" },
          { value: "social", label: "Relations sociales" },
          { value: "estime", label: "Estime de soi" },
          { value: "perseverance", label: "Persévérance" },
        ],
      },
    ],
  },
  {
    key: "perception",
    title: "Votre perception",
    items: [
      {
        kind: "likert",
        key: "impact_academique",
        prompt: "À quel point avez-vous l'impression que la procrastination influence votre parcours académique ?",
        scale: 4,
        labels: likertLabels,
      },
      {
        kind: "likert",
        key: "impact_vie_privee",
        prompt: "Et votre vie privée ainsi que votre bien-être ?",
        scale: 4,
        labels: likertLabels,
      },
      {
        kind: "likert",
        key: "comprehension_procrastination",
        prompt: "À quel point pensez-vous comprendre votre procrastination ?",
        scale: 4,
        labels: likertLabels,
      },
      {
        kind: "likert",
        key: "utilite_intervention",
        prompt: "Pensez-vous que cette intervention puisse vous être utile ?",
        scale: 4,
        labels: likertLabels,
      },
      {
        kind: "likert",
        key: "motivation_intervention",
        prompt: "À quel point êtes-vous motivé·e à suivre cette intervention ?",
        scale: 4,
        labels: likertLabels,
      },
    ],
  },
  {
    key: "ressenti",
    title: "Quand vous procrastinez",
    items: [
      {
        kind: "radio",
        key: "ressenti_procrastination",
        prompt:
          "Lorsque vous pensez à une tâche que vous êtes en train de procrastiner, que vous arrive-t-il le plus souvent ?",
        options: [
          { value: "A", label: "A. Je me sens agité·e, tendu·e ou dépassé·e." },
          { value: "B", label: "B. Je commence à avoir des pensées négatives sur moi-même ou sur mes capacités." },
          { value: "C", label: "C. Je me demande pourquoi je devrais le faire ou j'ai du mal à en trouver le sens." },
          { value: "D", label: "D. Je ne sais pas vraiment par où commencer ni comment m'organiser concrètement." },
        ],
      },
      {
        kind: "radio",
        key: "objectif_priorite",
        prompt: "Quel objectif aimeriez-vous atteindre en priorité grâce à cette intervention ?",
        options: [
          { value: "A", label: "A. Mieux gérer le stress, l'agitation et les distractions." },
          { value: "B", label: "B. Réduire les pensées négatives liées à la procrastination." },
          { value: "C", label: "C. Retrouver de la motivation et du sens dans vos études." },
          { value: "D", label: "D. Apprendre des stratégies concrètes pour commencer plus facilement et mieux vous organiser." },
        ],
      },
    ],
  },
];
