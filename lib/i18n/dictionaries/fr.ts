import type { Dictionary } from "./en";

const fr: Dictionary = {
  meta: {
    tagline: "Tout apprendre. Tout partager.",
    description:
      "Une bibliothèque ouverte de cours, tutoriels, parcours, quiz et PDF. Écrite par la communauté, relue sur GitHub, gratuite pour tout le monde.",
    explore: "Explorer la bibliothèque",
    exploreDescription:
      "Parcourez et filtrez tous les cours, tutoriels, parcours, aide-mémoire, quiz et PDF de Learn X.",
    contribute: "Contribuer",
    contributeDescription:
      "Publiez un cours, un tutoriel, un quiz ou un PDF sur Learn X avec un dossier et une pull request. Sans code et sans nouveau compte.",
    about: "À propos",
    aboutDescription:
      "Pourquoi Learn X existe, comment il fonctionne sans base de données et quel est son lien avec Emperia Dot Dev.",
    category: {
      one: "{count} ressource pour apprendre sur le thème « {title} ».",
      other: "{count} ressources pour apprendre sur le thème « {title} ».",
    },
  },

  common: {
    skip: "Aller au contenu",
    home: "Learn X, accueil",
    mainNavigation: "Navigation principale",
    explore: "Explorer",
    contribute: "Contribuer",
    about: "À propos",
    menu: "Menu",
    github: "Learn X sur GitHub",
    theme: "Basculer entre le thème clair et le thème sombre",
    breadcrumb: "Fil d’Ariane",
    library: "Bibliothèque",
    resources: { one: "{count} ressource", other: "{count} ressources" },
    updated: "Mis à jour le {date}",
  },

  language: {
    button: "Langue : {name}",
    translateTo: "Traduire en",
    other: "Une autre langue",
    choose: "Choisir une langue",
    translate: "Traduire",
    note: "Google traduit la page automatiquement, sur sa propre copie de ce site. Google peut voir ce que vous y lisez.",
  },

  pip: {
    open: "Demander à Pip, votre guide",
    hint: "Vous êtes nouveau ici ? Je suis Pip. Posez-moi vos questions sur cette bibliothèque.",
  },

  footer: {
    motto: "Le savoir appartient à tout le monde.",
    project: "Learn X est un projet open source créé par [Emperia Dot Dev] avec sa communauté.",
    library: "Bibliothèque",
    exploreAll: "Tout explorer",
    writingGuide: "Guide de rédaction",
    takePart: "Participer",
    contribute: "Proposer une ressource",
    suggest: "Suggérer un sujet",
    review: "Relire les pull requests ouvertes",
    contributors: "Contributeurs",
    projectTitle: "Projet",
    source: "Code source sur GitHub",
    handbook: "Manuel du contributeur",
    license: "Licence MIT (code)",
  },

  search: {
    open: "Rechercher",
    hero: "Chercher un cours, une leçon, un sujet",
    dialog: "Rechercher dans Learn X",
    label: "Rechercher des cours, des leçons et des sujets",
    placeholder: "Docker, valeurs propres, C++…",
    close: "Fermer la recherche",
    results: "Résultats",
    count: { one: "{count} résultat", other: "{count} résultats" },
    failed:
      "La recherche n’a pas pu être chargée. Vérifiez votre connexion et relancez votre recherche, ou [parcourez la bibliothèque].",
    nothing: "Il n’y a encore rien ici sur « {query} ».",
    writeIt: "Vous connaissez le sujet ? [Écrivez la première ressource].",
    categories: "Ou partez d’une catégorie",
    kinds: { category: "Catégorie", lesson: "Leçon", quiz: "Quiz", document: "PDF" },
  },

  types: {
    course: {
      label: "Cours",
      plural: "Cours",
      description: "Des leçons dans un ordre réfléchi, avec des quiz et des PDF.",
    },
    tutorial: {
      label: "Tutoriel",
      plural: "Tutoriels",
      description: "Un guide qui mène à un résultat précis.",
    },
    documentation: {
      label: "Documentation",
      plural: "Documentation",
      description: "Des références et des notes à consulter au besoin.",
    },
    roadmap: { label: "Parcours", plural: "Parcours", description: "Ce qu’il faut apprendre, et dans quel ordre." },
    cheatsheet: {
      label: "Aide-mémoire",
      plural: "Aide-mémoire",
      description: "L’essentiel d’un sujet, condensé.",
    },
    book: {
      label: "Livre ou PDF",
      plural: "Livres et PDF",
      description: "Un document à lire en ligne ou à télécharger.",
    },
    problems: {
      label: "Série d’exercices",
      plural: "Séries d’exercices",
      description: "Des exercices et des défis pour s’entraîner.",
    },
    quiz: { label: "Quiz", plural: "Quiz", description: "Des questions à choix multiples, avec des explications." },
    project: {
      label: "Projet",
      plural: "Projets",
      description: "Un travail pratique pour construire quelque chose de concret.",
    },
  },

  levels: {
    Beginner: "Débutant",
    Intermediate: "Intermédiaire",
    Advanced: "Avancé",
  },

  browser: {
    word: "Filtrer par mot",
    type: "Type",
    allTypes: "Tous les types",
    level: "Niveau",
    allLevels: "Tous les niveaux",
    tag: "Tag",
    allTags: "Tous les tags",
    sort: "Trier par",
    byTitle: "Titre, de A à Z",
    byUpdate: "Mise à jour récente",
    filtered: "{shown} sur {total}",
    clear: "Effacer les filtres",
    nothing: "Aucune ressource ne correspond à ces filtres. Retirez-en un, ou [ajoutez ce qui manque].",
  },

  home: {
    title: ["Tout apprendre.", "Tout partager."],
    intro:
      "Une bibliothèque ouverte de cours, de tutoriels, de quiz et de PDF. Chaque page est un fichier sur GitHub : tout le monde peut en écrire une, et tout le monde peut l’améliorer.",
    browse: "Parcourir la bibliothèque",
    add: "Ajouter une ressource",
    tree: "Un aperçu de la bibliothèque",
    yourTopic: "votre-sujet",
    byCategory: "Parcourir par catégorie",
    featured: "Pour bien commencer",
    recent: "Ajouts récents",
    all: { one: "Voir {count} ressource", other: "Voir les {count} ressources" },
    publishTitle: ["Ajoutez un dossier.", "Publiez un cours."],
    publish:
      "Ici, pas de formulaire à remplir ni de compte à créer. Écrivez en Markdown, ouvrez une pull request : une fois fusionnés, vos fichiers deviennent des pages. Vous ne touchez jamais au code du site.",
    how: "Comment contribuer",
    viewOnGitHub: "Voir sur GitHub",
    mapping: {
      course: "La page du cours, à l’adresse",
      lesson: "La première leçon, dans la barre latérale et dans la recherche",
      quiz: "Un quiz interactif, avec corrections et score",
      pdf: "Une page avec une visionneuse et un bouton de téléchargement",
    },
  },

  explore: {
    title: "La bibliothèque",
    intro: "Tout ce que la communauté a publié. Choisissez une catégorie, ou affinez la liste.",
    categories: "Catégories",
    resources: "Ressources",
    categoriesIn: "Catégories dans « {title} »",
    empty: "Encore rien dans « {title} »",
    missing: "Que manque-t-il dans « {title} » ?",
    invite:
      "Tout le monde peut ajouter une ressource. C’est un dossier avec un fichier Markdown, et vous pouvez le créer dans le navigateur.",
    addHere: "Ajouter une ressource ici",
  },

  reader: {
    overview: "Présentation",
    lessons: "Leçons",
    quizzes: "Quiz",
    documents: "Documents",
    more: "En plus",
    files: "Fichiers",
    inThisFolder: "Dans ce dossier",
    related: "Sur le même thème",
    tags: "Tags",
    quizHint: "Quiz",
    type: "Type",
    level: "Niveau",
    time: "Durée",
    author: "Auteur",
    authors: "Auteurs",
    start: "Commencer par « {title} »",
    objectives: "Ce que vous saurez faire",
    prerequisites: "Avant de commencer",
    readDocument: "Lire le document",
    previousAndNext: "Précédent et suivant",
    previous: "Précédent",
    next: "Suivant",
    onThisPage: "Sur cette page",
    pdfFrom: "Un PDF de « {title} », {size}.",
    pdfLanguage: "Ce document est en anglais.",
    download: "Télécharger ({size})",
    downloadFile: "Télécharger {name}",
    newTab: "Ouvrir dans un nouvel onglet",
    noEmbed:
      "Ce navigateur n’affiche pas les PDF à l’intérieur d’une page. Ouvrez le document dans son propre onglet, ou téléchargez-le pour le lire plus tard.",
    suggestEdit: "Suggérer une modification",
    viewSource: "Voir la source sur GitHub",
    licence: "Licence : {name}.",
    noLicence: "Aucune licence n’est indiquée pour cette ressource.",
    firstPublished: "Publié à l’origine sur [{host}].",
    lastUpdated: "Dernière mise à jour le {date}.",
    contributors: "Contributeurs :",
  },

  translation: {
    missing: "Cette page n’a pas encore été traduite : vous lisez l’original en anglais.",
    missingAction: "La traduire avec Google",
    outdated: "L’original en anglais a été amélioré depuis cette traduction.",
    outdatedAction: "Lire la dernière version",
    credit: "Traduit de l’anglais avec l’aide de l’IA.",
    original: "Lire l’original",
    report: "Signaler une erreur de traduction",
  },

  markdown: {
    note: "Note",
    tip: "Astuce",
    important: "Important",
    warning: "Attention",
    caution: "Danger",
    sectionLink: "Lien vers cette section",
    table: "Tableau",
    copy: "Copier",
    copyCode: "Copier le code",
    copied: "Copié",
    diagram: "Diagramme. Sa version texte suit.",
    diagramText: "Diagramme en texte",
    done: "Fait",
    toDo: "À faire",
  },

  quiz: {
    question: "Question {number}",
    correct: "Correct",
    incorrect: "Pas tout à fait",
    selectAll: "Cochez toutes les bonnes réponses.",
    yourAnswerCorrect: "Votre réponse, correcte",
    correctAnswer: "Bonne réponse",
    yourAnswer: "Votre réponse",
    why: "Pourquoi",
    score: "Score : {score} sur {total}",
    perfect: "Toutes vos réponses sont justes.",
    review:
      "Chaque question ci-dessous montre la bonne réponse, et la raison quand l’auteur en a donné une.",
    retry: "Recommencer",
    submit: "Valider les réponses",
    checking: "Vérification…",
    failed: "Les réponses n’ont pas pu être chargées. Vérifiez votre connexion et validez à nouveau.",
    incomplete: {
      one: "Il reste {count} question sans réponse.",
      other: "Il reste {count} questions sans réponse.",
    },
    progress: "Réponses : {done} sur {total}",
    noScript: "La vérification des réponses nécessite JavaScript.",
  },

  builder: {
    what: "Que partagez-vous ?",
    where: "Où le ranger ?",
    chooseCategory: "Choisir une catégorie",
    newCategory: "Une nouvelle catégorie",
    newCategoryName: "Nom de la nouvelle catégorie, en anglais. Utilisez / pour une catégorie dans une autre.",
    title: "Quel est son titre, en anglais ?",
    titlePlaceholder: "Kubernetes basics",
    preview: "Ce qui sera créé",
    publishedAt: "Publié à l’adresse",
    write: "Écrire sur GitHub",
    notReady: "Choisissez d’abord une catégorie et un titre",
    hint: "Ouvre l’éditeur de GitHub avec le modèle déjà rempli. La première fois, GitHub vous demande de créer un fork du projet. Si l’éditeur s’ouvre ensuite vide, revenez ici et cliquez à nouveau sur le bouton.",
    copyTemplate: "Copier le modèle",
  },

  contribute: {
    title: "Vous savez quelque chose ? Écrivez-le ici.",
    intro:
      "Une ressource est un dossier qui contient un fichier Markdown. Vous pouvez en créer une dans le navigateur, sans rien installer et sans voir le code de ce site.",
    start: "Commencer une ressource",
    englishTitle: "Écrivez en anglais. Nous traduisons.",
    english:
      "Chaque ressource est d’abord écrite en anglais, pour que tout le monde puisse la relire et l’améliorer. Dès qu’elle est fusionnée, nous la traduisons dans les autres langues du site. Votre anglais n’a pas besoin d’être parfait : les relecteurs vous aideront.",
    stepsTitle: "D’ici à la pull request",
    stepsIntro:
      "Une pull request est une proposition : « merci d’ajouter ces fichiers ». Si vous n’en avez jamais fait, c’est un bon endroit pour commencer.",
    steps: [
      {
        title: "Connectez-vous à GitHub",
        text: "Les fichiers de ce site se trouvent sur GitHub. Un compte gratuit suffit.",
      },
      {
        title: "Ouvrez l’éditeur",
        text: "Répondez aux trois questions ci-dessus et cliquez sur « Écrire sur GitHub ». La première fois, GitHub vous propose de créer un fork du dépôt : c’est votre propre copie, dans laquelle vous travaillez. Acceptez.",
      },
      {
        title: "Remplacez le texte du modèle",
        text: "Écrivez en anglais. Conservez les lignes placées entre les deux marqueurs --- car elles contiennent le titre et la description. L’onglet « Preview » montre à quoi ressemblera le reste.",
      },
      {
        title: "Cliquez sur « Commit changes »",
        text: "Puis sur « Propose changes ». Pour ajouter des leçons, des images ou des PDF, ouvrez le même dossier dans votre fork et choisissez « Add file ». Vous pouvez aussi envoyer plusieurs fichiers à la fois.",
      },
      {
        title: "Ouvrez la pull request",
        text: "Cliquez sur « Create pull request » et remplissez le court formulaire. Vous nous demandez ainsi d’ajouter votre dossier à la bibliothèque.",
      },
    ],
    folderTitle: "Que mettre dans le dossier",
    folderIntro:
      "Un fichier d’entrée indique ce qu’est le dossier. Tout le reste est facultatif et peut être ajouté plus tard.",
    table: {
      label: "Fichiers d’un dossier de ressource",
      file: "Fichier",
      required: "Obligatoire",
      purpose: "Rôle",
      oneOfThese: "L’un d’eux",
      optional: "Facultatif",
      makes: "Fait du dossier une ressource de ce type : {type}",
      or: "{first} ou {second}",
      pdfs: "Fichiers PDF",
      images: "Images",
      modules: "Les leçons, en fichiers Markdown numérotés",
      quizzes: "Des quiz interactifs",
      resources: "Des liens pour aller plus loin",
      pdfsPurpose: "Affichés dans une visionneuse, proposés en téléchargement",
      imagesPurpose: "Utilisées dans vos pages",
    },
    filesTitle: "À quoi ressemblent les fichiers",
    filesIntro:
      "Markdown, c’est du texte brut avec quelques signes pour les titres, les listes et les liens. Le [guide de rédaction](/learn/learn-x/writing-guide) montre tout ce qu’il permet ici, y compris les formules et les diagrammes.",
    editorTitle: "Vous préférez votre propre éditeur ?",
    editor:
      "[Créez un fork du dépôt] et travaillez sur votre ordinateur. C’est plus simple pour les cours longs, et vous pouvez les prévisualiser exactement tels qu’ils seront publiés. L’aperçu nécessite Node.js 20 ou plus récent.",
    afterTitle: "Après votre envoi",
    after: [
      {
        title: "Une vérification se lance en quelques minutes",
        text: "Elle cherche les fichiers manquants, les liens cassés et les quiz sans bonne réponse. Si quelque chose ne va pas, elle indique le fichier, la ligne et la correction à faire.",
      },
      {
        title: "Une personne relit",
        text: "Un mainteneur peut proposer des changements. C’est une conversation, pas un examen.",
      },
      {
        title: "C’est publié",
        text: "Après la fusion, le site se reconstruit tout seul. Vos pages apparaissent dans la navigation et dans la recherche, avec votre nom.",
      },
      {
        title: "Nous traduisons",
        text: "En attendant, les personnes qui lisent le site dans une autre langue voient votre texte anglais.",
      },
    ],
    rulesTitle: "Ce que nous vous demandons",
    rules: `- **Écrivez en anglais.** Nous nous occupons des traductions : merci de ne pas envoyer les vôtres.
- **Écrivez vous-même, ou ayez l’autorisation.** Gratuit à télécharger ne veut pas dire libre de republication. C’est particulièrement important pour les PDF et les livres.
- **Indiquez la licence.** Sans indication de votre part, votre propre texte est publié sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) : chacun peut le réutiliser, à condition de vous citer.
- **Citez vos sources.** Citez les passages repris, ajoutez les liens et nommez les personnes dont le travail vous a servi.
- **Vérifiez les faits et exécutez votre code.** Même si un assistant IA vous a aidé, vous restez l’auteur, et responsable de chaque phrase.
- **Écrivez pour tout le monde.** Décrivez vos images, expliquez les abréviations, et évitez « simplement » et « évidemment ».`,
    handbook: "Lire le manuel du contributeur",
    readme: "README du projet",
    suggest: "Plutôt suggérer un sujet",
  },

  about: {
    title: "Une bibliothèque où chacun peut ajouter son étagère.",
    intro:
      "Learn X est une collection gratuite et open source de supports d’apprentissage. Elle est écrite par les personnes qui s’en servent.",
    sections: [
      {
        title: "Pourquoi ce site existe",
        text: `Les bonnes explications sont partout, mais elles se perdent facilement. Elles dorment dans des notes de cours que personne ne peut ouvrir en dehors de la classe, dans des discussions qui défilent et disparaissent, et sur des blogs qui s’éteignent avec leur hébergement.

Et quand quelqu’un y trouve une erreur, il n’y a le plus souvent aucun moyen de la corriger.

Le logiciel open source a résolu ce problème depuis longtemps : publier le travail, laisser chacun proposer un changement et le relire ensemble. Learn X applique la même idée aux supports d’apprentissage.`,
      },
      {
        title: "Comment ça marche",
        text: `Il n’y a ni base de données ni interface d’administration. La bibliothèque est un dossier nommé \`content\` dans un [dépôt GitHub]({github}).

- Un dossier est une catégorie, et les dossiers qu’il contient sont des sous-catégories.
- Un dossier avec un fichier d’entrée, comme \`course.md\`, est une ressource.
- Quand un changement est approuvé, le site relit le dossier et se reconstruit.

La navigation, la recherche, les quiz et les pages des PDF viennent tous de ces fichiers. Chaque page renvoie à sa source, et tout son historique est public.`,
      },
      {
        title: "Dans votre langue",
        text: `Les contributeurs écrivent en anglais, pour que tout le monde puisse tout relire. Nous traduisons la bibliothèque dans d’autres langues avec l’aide de l’IA, et nous corrigeons ce que les lecteurs nous signalent.

Une page qui n’a pas encore de traduction s’affiche en anglais. Pour toute autre langue, le menu en haut de la page ouvre une copie traduite par Google.`,
      },
      {
        title: "Ce que nous croyons",
        text: `**Le savoir appartient à tout le monde.** Lire ne demande aucun compte et ne coûte rien, et le site ne vous suit pas.

**Contribuer doit être facile.** Si vous savez écrire un document, vous pouvez publier un cours. Ne pas savoir programmer n’est pas un obstacle.

**Les auteurs méritent d’être cités.** Chaque ressource indique ses auteurs, ses contributeurs et sa licence.

**Rien n’est jamais terminé.** Toute page peut être corrigée par la personne qui remarque l’erreur.`,
      },
      {
        title: "Learn X et Emperia Dot Dev",
        text: `[Emperia Dot Dev]({emperia}) est une entreprise de logiciels basée à Tunis. Elle a lancé Learn X et en maintient le code.

Le savoir ne lui appartient pas. Les auteurs gardent les droits sur ce qu’ils écrivent, et le code est publié sous [licence MIT]({license}). Chacun peut créer un fork du projet entier et faire vivre sa propre bibliothèque.`,
      },
    ],
    contribute: "Proposer une ressource",
    explore: "Explorer la bibliothèque",
  },

  notFound: {
    title: "Il n’y a pas de page ici",
    text: "Elle a peut-être changé de nom, ou personne ne l’a encore écrite. Cherchez dans la bibliothèque, ou écrivez-la vous-même.",
    report: "Signaler un lien cassé",
  },
};

export default fr;
