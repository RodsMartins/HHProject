import type { Profile } from "./types";

export const profiles: Profile[] = [
  {
    key: "camille",
    name: "Camille",
    tagline: "« J'ai perdu le sens de mes choix académiques »",
    description:
      "Camille est en deuxième année de bachelor. Depuis quelque temps, elle a de plus en plus de difficulté à se motiver pour ses cours. Elle fait ses travaux à la dernière minute et se sent souvent détachée de ses études.\n\nAu fond, Camille n'est plus certaine que ce cursus lui corresponde vraiment. Elle l'a choisi parce qu'il offrait de bonnes perspectives d'emploi et rassurait ses proches, mais elle a perdu de vue ce qui compte réellement pour elle.\n\nQuand elle doit étudier, elle pense souvent :\n« À quoi bon ? »\n« Je vais faire le minimum pour passer. »\n\nElle procrastine surtout parce qu'elle ne ressent plus beaucoup de sens ou d'intérêt dans ce qu'elle fait.",
    accent: "#9C7AA8",
    exercises: ["exploration_valeurs", "point_de_choix", "pomodoro", "priorisation"],
  },
  {
    key: "alex",
    name: "Alex",
    tagline: "« Je regarde juste une dernière vidéo et ensuite je m'y mets »",
    description:
      "Alex veut sincèrement être plus organisé. Il lui arrive de faire des plans pour avancer dans ses travaux… mais une fois le moment venu, il trouve une activité plus alléchante à faire pour éviter de travailler.\n\nIl ouvre son ordinateur pour travailler, puis regarde ses mails, une vidéo, son fil Instagram ou commence une autre tâche \"rapide\", au lieu d'écrire ce rapport contraignant.\n\nLes minutes deviennent des heures. Alex sait que cela entrave ses objectifs, mais sur le moment, il choisit, malgré tout, ce qui procure un soulagement ou du plaisir immédiat.\n\nIl se dit souvent :\n« Je commence dans cinq minutes. »\nPuis il finit par travailler dans l'urgence et culpabilise ensuite.",
    accent: "#5B9BC9",
    exercises: ["contrat_acceptation", "point_de_choix", "meditation_respiration", "pomodoro", "priorisation"],
  },
  {
    key: "sarah",
    name: "Sarah",
    tagline: "« Mon cerveau part dans tous les sens »",
    description:
      "Sarah essaie de se concentrer, mais son attention s'éparpille rapidement. Pendant qu'elle lit un texte, elle pense soudainement à autre chose : un problème à régler, une conversation passée, tout ce qu'elle doit faire demain…\n\nElle passe beaucoup de temps \"dans sa tête\". Même lorsqu'elle est assise devant son travail, elle a l'impression de ne pas être vraiment présente.\n\nElle se dit souvent :\n« Mon cerveau ne s'arrête jamais. »\n« Pourquoi je n'arrive pas à rester concentrée ? »\n\nSarah procrastine plutôt parce qu'elle a de la difficulté à garder son attention sur une tâche que par manque de volonté.",
    accent: "#C9A66B",
    exercises: ["meditation_respiration", "point_de_choix", "pomodoro", "priorisation"],
  },
  {
    key: "julien",
    name: "Julien",
    tagline: "« Je me raconte des histoires, et elles me bloquent »",
    description:
      "Quand Julien pense à ses travaux ou à ses examens, son esprit se remplit rapidement de pensées négatives.\n« Ce prof est stupide, ça sert à rien d'apprendre ce qu'il dit. »\n« Je suis nul dans ce cours, je n'y arriverai pas. »\n« Si je ne peux pas le faire parfaitement, ça ne sert à rien de commencer. »\n\nCes pensées prennent tellement de place qu'il finit souvent par éviter la tâche complètement.\n\nIl trouve aussi facilement des raisons pour remettre à plus tard :\n« Je travaillerai mieux demain. »\n« Je dois être dans le bon état d'esprit avant de commencer. »\n\nJulien a parfois l'impression que ses pensées dirigent ses comportements.",
    accent: "#5C8A6B",
    exercises: ["defusion", "contrat_pensees", "pomodoro", "priorisation"],
  },
  {
    key: "thomas",
    name: "Thomas",
    tagline: "« Ma valeur dépend de mes performances »",
    description:
      "Thomas est très dur envers lui-même. Lorsqu'il fait une erreur ou obtient un résultat pas satisfaisant, il ressent de la honte, et se dévalorise beaucoup.\n« Je suis nul comparé à mon frère. »\n« Je suis le pire des râtés. »\n\nParfois, il se met beaucoup de pression à devoir exceller. En effet, une image positive de lui-même en dépend.\n\nCommencer une tâche devient alors risqué : s'il donne du sien mais échoue malgré tout, cela semble remettre en question sa valeur personnelle, ou son intelligence.\n\nSans vraiment s'en rendre compte, il procrastine parfois pour protéger son estime de lui-même.",
    accent: "#8A5E7A",
    exercises: ["loving_kindness", "defusion", "pomodoro", "priorisation"],
  },
];

export function getProfile(key: string): Profile | undefined {
  return profiles.find((p) => p.key === key);
}
