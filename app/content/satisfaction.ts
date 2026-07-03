// Formulaire de satisfaction — adaptation uMARS pour le site web.
// Hors système d'overrides/registry : contenu statique, utilisé uniquement
// par /satisfaction/[token] (formulaire public) et /admin/satisfaction (scores).

export type ScaleKey =
  | "q1" | "q2" | "q3" | "q4" | "q5"
  | "q6" | "q7" | "q8" | "q9"
  | "q10" | "q11" | "q12"
  | "q13" | "q14" | "q15" | "q16"
  | "q17" | "q18" | "q19" | "q20"
  | "f1" | "f2" | "f3" | "f4" | "f5" | "f6";

export type TextKey = "q7_comment" | "q13_comment" | "f_comment" | "q21_suggestions";

export type SurveyBlock =
  | { kind: "scale"; key: ScaleKey; title: string; prompt: string; options: { value: number; label: string }[] }
  | { kind: "scale-endpoints"; key: ScaleKey; title: string; prompt: string; endpoints: [string, string] }
  | { kind: "text"; key: TextKey; prompt: string };

export type SurveySection = {
  id: string;
  title: string;
  intro?: string;
  blocks: SurveyBlock[];
};

export const SATISFACTION_TITLE = "Échelle d'évaluation du site web — version utilisateur";
export const SATISFACTION_SITE_NAME = "Programme Procrastination";
export const SATISFACTION_CONSIGNE =
  "Choisis le chiffre qui représente le plus précisément la qualité du site web que tu évalues. " +
  "Tous les items sont évalués sur une échelle de 5 points allant de « 1. inadéquat » à « 5. excellent ».";

export const SATISFACTION_HONESTY_NOTE =
  "Sois honnête : ce sont tes critiques qui nous font avancer. " +
  "Ne mets pas de bonnes notes pour nous faire plaisir — si quelque chose t'a agacé·e, " +
  "ennuyé·e ou semblé raté, dis-le franchement. Un retour sincère nous aide bien plus " +
  "qu'un retour gentil.";

export const SATISFACTION_COMMENT_NOTE =
  "Sous chaque question, tu trouveras un espace commentaire : utilise-le si tu as " +
  "remarqué quelque chose en lien avec cette question et que tu as envie de le partager " +
  "ou de préciser ta réponse.";

export const SATISFACTION_PRELIM = {
  prompt: "Est-ce que tu as déjà utilisé une app / un site pour la procrastination ?",
  functionsPrompt: "Quelles fonctions faisaient partie de cette app / ce site ?",
  helpedPrompt: "En quoi est-ce que ça t'avait aidé·e ?",
};

export const SATISFACTION_SECTIONS: SurveySection[] = [
  {
    id: "A",
    title: "Section A — Engagement",
    intro:
      "Amusant, intéressant, personnalisable, interactif, avec des notifications (envoi d'alertes, de messages, de rappels, de retours d'expérience, permet le partage).",
    blocks: [
      {
        kind: "scale",
        key: "q1",
        title: "Divertissement",
        prompt:
          "Le site web est-il amusant / divertissant à utiliser ? A-t-il des composants qui le rendent plus amusant que d'autres sites web similaires ?",
        options: [
          { value: 1, label: "1. Pas du tout amusant ou divertissant" },
          { value: 2, label: "2. Plutôt ennuyeux" },
          { value: 3, label: "3. Ok, moyennement amusant et divertissant, permet de divertir l'utilisateur pendant un bref instant (< 5 minutes)" },
          { value: 4, label: "4. Assez amusant et divertissant, permet de divertir l'utilisateur pendant un certain temps (5 à 10 minutes au total)" },
          { value: 5, label: "5. Très amusant et divertissant, permet de stimuler une utilisation répétée" },
        ],
      },
      {
        kind: "scale",
        key: "q2",
        title: "Intérêt",
        prompt:
          "Le site web est-il intéressant à utiliser ? Présente-t-il ses informations de manière intéressante par rapport à d'autres sites web similaires ?",
        options: [
          { value: 1, label: "1. Pas du tout intéressant" },
          { value: 2, label: "2. Pas très intéressant" },
          { value: 3, label: "3. Ok, moyennement intéressant ; permet d'engager l'utilisateur pendant une courte durée (< 5 minutes)" },
          { value: 4, label: "4. Assez intéressant ; permet d'engager l'utilisateur pendant un certain temps (5 à 10 minutes au total)" },
          { value: 5, label: "5. Très intéressant, permet d'engager l'utilisateur de manière répétée" },
        ],
      },
      {
        kind: "scale",
        key: "q3",
        title: "Personnalisation",
        prompt:
          "Le site web permet-il de personnaliser les paramètres et les préférences que tu souhaites (par exemple le son, le contenu et les notifications) ?",
        options: [
          { value: 1, label: "1. N'autorise aucune personnalisation de l'interface ou nécessite la saisie d'un réglage à chaque fois" },
          { value: 2, label: "2. Permet peu de personnalisation et limite les fonctionnalités du site web" },
          { value: 3, label: "3. Personnalisation de base pour un fonctionnement adéquat" },
          { value: 4, label: "4. Permet de nombreuses options de personnalisation" },
          { value: 5, label: "5. Permet une personnalisation complète des caractéristiques / préférences de l'utilisateur, mémorise tous les paramètres" },
        ],
      },
      {
        kind: "scale",
        key: "q4",
        title: "Interactivité",
        prompt:
          "Le site web permet-il à l'utilisateur de saisir des données, de fournir un retour d'information, de contenir des invitations (rappels, options de partage, notifications, etc.) ?",
        options: [
          { value: 1, label: "1. Aucune fonction interactive et/ou aucune réponse à la saisie de l'utilisateur" },
          { value: 2, label: "2. Quelques fonctions interactives, mais pas assez, ce qui limite les fonctions du site web" },
          { value: 3, label: "3. Fonctionnalités interactives de base pour un fonctionnement adéquat" },
          { value: 4, label: "4. Offre une variété de fonctions interactives, de retours d'information et d'options de saisie pour l'utilisateur" },
          { value: 5, label: "5. Très haut niveau de réactivité grâce aux fonctionnalités interactives, retours d'expérience et options de saisie de l'utilisateur" },
        ],
      },
      {
        kind: "scale",
        key: "q5",
        title: "Groupe ciblé",
        prompt:
          "Le contenu du site web (informations visuelles, langage, conception) est-il approprié au public ciblé ?",
        options: [
          { value: 1, label: "1. Totalement inapproprié, peu clair ou déroutant" },
          { value: 2, label: "2. Principalement inapproprié, peu clair ou déroutant" },
          { value: 3, label: "3. Acceptable mais pas spécifiquement conçu pour le public ciblé. Peut être inapproprié / peu clair / confus à certains moments" },
          { value: 4, label: "4. Conçu pour le public ciblé, avec des problèmes mineurs" },
          { value: 5, label: "5. Conçu spécifiquement pour le public ciblé, aucun problème n'a été constaté" },
        ],
      },
    ],
  },
  {
    id: "B",
    title: "Section B — Fonctionnalité",
    intro: "Fonctionnement du site web, facilité d'apprentissage, fluidité de navigation, logique de flux.",
    blocks: [
      {
        kind: "scale",
        key: "q6",
        title: "Performance",
        prompt:
          "Avec quelle précision / rapidité les fonctionnalités et les composants du site web (boutons / menus) fonctionnent-ils ?",
        options: [
          { value: 1, label: "1. Le site web ne fonctionne pas ; pas de réponse / réponse insuffisante / réponse imprécise (par exemple interruption anormale / bugs / fonctionnalités cassées, etc.)" },
          { value: 2, label: "2. Certaines fonctionnalités marchent, mais sont lentes ou présentent des problèmes techniques majeurs" },
          { value: 3, label: "3. Le site web fonctionne dans l'ensemble. Certains problèmes techniques doivent être corrigés / parfois lent" },
          { value: 4, label: "4. Principalement fonctionnel avec des problèmes mineurs / négligeables" },
          { value: 5, label: "5. Réponse parfaite / rapide ; aucun bug technique constaté ou contient un indicateur de « temps de chargement restant » (le cas échéant)" },
        ],
      },
      {
        kind: "scale",
        key: "q7",
        title: "Facilité d'utilisation",
        prompt:
          "Dans quelle mesure est-il facile d'apprendre à utiliser le site web ; dans quelle mesure les étiquettes, les icônes des menus et les instructions sont-elles claires ?",
        options: [
          { value: 1, label: "1. Pas d'instruction / instructions limitées ; les étiquettes / icônes de menu sont déroutantes ; compliquées" },
          { value: 2, label: "2. Demande beaucoup de temps ou d'efforts" },
          { value: 3, label: "3. Demande un peu de temps ou d'effort" },
          { value: 4, label: "4. Facile d'apprendre à utiliser le site web (ou contient des instructions claires)" },
          { value: 5, label: "5. Capable d'utiliser le site web immédiatement ; intuitif ; simple (pas d'instructions nécessaires)" },
        ],
      },
      {
        kind: "text",
        key: "q7_comment",
        prompt: "Sinon, qu'est-ce que tu as trouvé pas clair ?",
      },
      {
        kind: "scale",
        key: "q8",
        title: "Navigation",
        prompt:
          "Le passage entre les écrans est-il logique ? Le site web comporte-t-il tous les liens nécessaires entre les écrans ?",
        options: [
          { value: 1, label: "1. Aucune connexion logique entre les écrans / la navigation est difficile" },
          { value: 2, label: "2. Compréhensible après beaucoup de temps / d'efforts" },
          { value: 3, label: "3. Compréhensible après un certain temps / effort" },
          { value: 4, label: "4. Facile à comprendre / naviguer" },
          { value: 5, label: "5. Navigation parfaitement logique, facile, claire et intuitive, et/ou dispose de raccourcis" },
        ],
      },
      {
        kind: "scale",
        key: "q9",
        title: "Conception gestuelle",
        prompt:
          "Les clics / balayages / défilements ont-ils un intérêt ? Sont-ils cohérents sur tous les éléments / écrans ?",
        options: [
          { value: 1, label: "1. Complètement incohérents / confus" },
          { value: 2, label: "2. Souvent incohérents / confus" },
          { value: 3, label: "3. Ok, moyennement cohérents / éléments déroutants" },
          { value: 4, label: "4. Majoritairement cohérents / intuitifs avec des problèmes négligeables" },
          { value: 5, label: "5. Parfaitement cohérents et intuitifs" },
        ],
      },
    ],
  },
  {
    id: "C",
    title: "Section C — Esthétique",
    intro: "Conception graphique, attrait visuel global, jeu de couleurs et cohérence stylistique.",
    blocks: [
      {
        kind: "scale",
        key: "q10",
        title: "Mise en page",
        prompt:
          "La disposition et la taille des boutons, des icônes, des menus et du contenu sur l'écran sont-elles appropriées ?",
        options: [
          { value: 1, label: "1. Très mauvaise conception, encombrée, certaines options impossibles à sélectionner, localiser, voir ou lire" },
          { value: 2, label: "2. Mauvaise conception, aléatoire, peu claire, certaines options difficiles à sélectionner / localiser / voir / lire" },
          { value: 3, label: "3. Satisfaisante, quelques problèmes de sélection / localisation / visualisation / lecture des éléments" },
          { value: 4, label: "4. Plutôt claire, capable de sélectionner / localiser / voir / lire des éléments" },
          { value: 5, label: "5. Professionnelle, simple, claire, ordonnée, organisée de manière logique" },
        ],
      },
      {
        kind: "scale",
        key: "q11",
        title: "Graphismes",
        prompt:
          "Quelle est la qualité / résolution des graphismes utilisés pour les boutons, icônes, menus et contenu ?",
        options: [
          { value: 1, label: "1. Graphismes amateurs, conception visuelle très médiocre — disproportionnée, complètement incohérente sur le plan stylistique" },
          { value: 2, label: "2. Graphismes de faible qualité / faible résolution ; conception visuelle de mauvaise qualité — disproportionnée" },
          { value: 3, label: "3. Graphismes et conception visuelle de qualité moyenne (style généralement cohérent)" },
          { value: 4, label: "4. Graphismes de haute qualité / résolution et conception visuelle — principalement proportionnés, stylistiquement cohérents" },
          { value: 5, label: "5. Graphismes et conception visuelle de très haute qualité / résolution — proportionnés, cohérents d'un point de vue stylistique" },
        ],
      },
      {
        kind: "scale",
        key: "q12",
        title: "Attrait visuel",
        prompt: "Quelle est l'apparence du site web ?",
        options: [
          { value: 1, label: "1. Très mauvaise organisation visuelle : désagréable à regarder, mal conçue, couleurs discordantes et mal assorties" },
          { value: 2, label: "2. Mauvaise organisation visuelle : mal conçue, mauvaise utilisation des couleurs, visuellement ennuyeuse" },
          { value: 3, label: "3. Ok : organisation visuelle moyenne, ni agréable, ni désagréable à regarder" },
          { value: 4, label: "4. Assez bonne organisation visuelle : agréable à regarder, graphisme homogène — cohérent et conçu de manière professionnelle" },
          { value: 5, label: "5. Très bonne organisation visuelle : magnifique — très attrayante, mémorable, remarquable ; l'utilisation des couleurs met en valeur les fonctions / menus du site web" },
        ],
      },
    ],
  },
  {
    id: "D",
    title: "Section D — Information",
    intro:
      "Contient des informations de haute qualité (texte, retours d'expérience, références) provenant d'une source crédible.",
    blocks: [
      {
        kind: "scale",
        key: "q13",
        title: "Qualité des informations",
        prompt:
          "Le contenu du site web est-il correct, bien rédigé et pertinent par rapport à l'objectif / au sujet du site web ?",
        options: [
          { value: 1, label: "1. Non pertinent / inapproprié / incohérent / incorrect" },
          { value: 2, label: "2. Pauvre. Très peu pertinent / approprié / cohérent / peut être incorrect" },
          { value: 3, label: "3. Modérément pertinent / approprié / cohérent / et semble correct" },
          { value: 4, label: "4. Pertinent / approprié / cohérent / correct" },
          { value: 5, label: "5. Très pertinent, approprié, cohérent et correct" },
        ],
      },
      {
        kind: "text",
        key: "q13_comment",
        prompt: "Quelles informations laissaient à désirer selon toi ?",
      },
      {
        kind: "scale",
        key: "q14",
        title: "Quantité d'information",
        prompt: "L'information contenue dans le site web est-elle complète mais concise ?",
        options: [
          { value: 1, label: "1. Minimale ou très insuffisante" },
          { value: 2, label: "2. Insuffisante" },
          { value: 3, label: "3. Ok, mais moyennement complète ou concise" },
          { value: 4, label: "4. Offre un large éventail d'informations, présente quelques lacunes ou des détails inutiles ; ou ne contient pas de lien vers d'autres informations et ressources" },
          { value: 5, label: "5. Complète et concise ; contient des liens vers d'autres informations et ressources" },
        ],
      },
      {
        kind: "scale",
        key: "q15",
        title: "Infographies",
        prompt:
          "L'explication visuelle des concepts — à travers des tableaux / graphiques / images / vidéos, etc. — est-elle claire, logique, correcte ?",
        options: [
          { value: 1, label: "1. Pas du tout claires / très confuses / incorrectes ou manquantes" },
          { value: 2, label: "2. Généralement peu claires / assez confuses / incorrectes" },
          { value: 3, label: "3. Ok, mais souvent pas claires / confuses / incorrectes" },
          { value: 4, label: "4. Assez claires / logiques / correctes avec des problèmes négligeables" },
          { value: 5, label: "5. Parfaitement claires / logiques / correctes" },
        ],
      },
      {
        kind: "scale",
        key: "q16",
        title: "Crédibilité",
        prompt: "Les informations contenues dans le site web semblent-elles provenir d'une source crédible ?",
        options: [
          { value: 1, label: "1. Source suspecte" },
          { value: 2, label: "2. Manque de crédibilité" },
          { value: 3, label: "3. Non suspect mais la légitimité de la source n'est pas claire" },
          { value: 4, label: "4. Il est possible que cela provienne d'une source légitime" },
          { value: 5, label: "5. Provient certainement d'une source légitime / spécialisée" },
        ],
      },
    ],
  },
  {
    id: "E",
    title: "Section E — Qualité subjective",
    blocks: [
      {
        kind: "scale",
        key: "q17",
        title: "Recommandation",
        prompt: "Recommanderais-tu ce site web à un·e ami·e qui pourrait en bénéficier ?",
        options: [
          { value: 1, label: "1. Pas du tout — Je ne recommanderais ce site web à personne" },
          { value: 2, label: "2. Il y a très peu de personnes à qui je recommanderais ce site web" },
          { value: 3, label: "3. Peut-être — Il y a plusieurs personnes à qui je le recommanderais" },
          { value: 4, label: "4. Il y a de nombreuses personnes à qui je recommanderais ce site web" },
          { value: 5, label: "5. Absolument — Je recommanderais ce site web à tout le monde" },
        ],
      },
      {
        kind: "scale",
        key: "q18",
        title: "Fréquence d'utilisation",
        prompt:
          "Combien de fois penses-tu que tu utiliserais ce site web au cours des 12 prochains mois s'il était pertinent pour toi ?",
        options: [
          { value: 1, label: "1. Jamais" },
          { value: 2, label: "2. 1–2" },
          { value: 3, label: "3. 3–10" },
          { value: 4, label: "4. 10–50" },
          { value: 5, label: "5. > 50" },
        ],
      },
      {
        kind: "scale-endpoints",
        key: "q19",
        title: "Volonté de payer",
        prompt: "Payerais-tu pour ce site web ?",
        endpoints: ["Définitivement non", "Définitivement oui"],
      },
      {
        kind: "scale",
        key: "q20",
        title: "Note globale",
        prompt: "Quelle note globale attribues-tu au site web ?",
        options: [
          { value: 1, label: "★ — L'un des pires sites web que j'ai utilisés" },
          { value: 2, label: "★★" },
          { value: 3, label: "★★★ — Moyenne" },
          { value: 4, label: "★★★★" },
          { value: 5, label: "★★★★★ — L'un des meilleurs sites web que j'ai utilisés" },
        ],
      },
    ],
  },
  {
    id: "F",
    title: "Section F — Impact perçu",
    intro:
      "Échelle d'accord de 5 points : 1 = « Pas du tout d'accord » … 5 = « Tout à fait d'accord ».",
    blocks: [
      {
        kind: "scale-endpoints",
        key: "f1",
        title: "Sensibilisation",
        prompt:
          "Ce site web m'a permis de prendre conscience de l'importance de s'intéresser aux comportements liés à la procrastination.",
        endpoints: ["Pas du tout d'accord", "Tout à fait d'accord"],
      },
      {
        kind: "scale-endpoints",
        key: "f2",
        title: "Connaissances",
        prompt:
          "Ce site web a amélioré mes connaissances et ma compréhension des comportements en matière de procrastination.",
        endpoints: ["Pas du tout d'accord", "Tout à fait d'accord"],
      },
      {
        kind: "scale-endpoints",
        key: "f3",
        title: "Attitudes",
        prompt:
          "Ce site web a changé mes attitudes envers l'amélioration de ce comportement de procrastination.",
        endpoints: ["Pas du tout d'accord", "Tout à fait d'accord"],
      },
      {
        kind: "scale-endpoints",
        key: "f4",
        title: "Intention de changer",
        prompt:
          "Ce site web a augmenté mes intentions / ma motivation à l'égard de ce comportement de procrastination.",
        endpoints: ["Pas du tout d'accord", "Tout à fait d'accord"],
      },
      {
        kind: "scale-endpoints",
        key: "f5",
        title: "Recherche d'aide",
        prompt:
          "Ce site web m'encouragerait à demander de l'aide supplémentaire pour faire face à ce comportement de procrastination (si j'en avais besoin).",
        endpoints: ["Pas du tout d'accord", "Tout à fait d'accord"],
      },
      {
        kind: "scale-endpoints",
        key: "f6",
        title: "Changement de comportement",
        prompt:
          "L'utilisation de ce site web augmentera / diminuera les comportements de procrastination.",
        endpoints: ["Pas du tout d'accord", "Tout à fait d'accord"],
      },
      {
        kind: "text",
        key: "f_comment",
        prompt: "Autres commentaires sur le site web ?",
      },
    ],
  },
  {
    id: "fin",
    title: "Pour finir",
    blocks: [
      {
        kind: "text",
        key: "q21_suggestions",
        prompt: "As-tu des suggestions d'amélioration globales pour le site web ?",
      },
    ],
  },
];

export const REQUIRED_SCALE_KEYS: ScaleKey[] = SATISFACTION_SECTIONS.flatMap((s) =>
  s.blocks.filter((b) => b.kind !== "text").map((b) => b.key as ScaleKey)
);

export const TEXT_KEYS: TextKey[] = SATISFACTION_SECTIONS.flatMap((s) =>
  s.blocks.filter((b) => b.kind === "text").map((b) => b.key as TextKey)
);
