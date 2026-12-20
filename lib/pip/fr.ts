import type { Knowledge } from "./types";

const fr: Knowledge = {
  name: "Pip",
  title: "Pip, votre guide",
  status: "répond instantanément",
  restart: "Recommencer",
  close: "Fermer",
  inputLabel: "Poser une question à Pip",
  placeholder: "Une question, ou un sujet",
  send: "Envoyer",
  typing: "Pip écrit",
  disclaimer: "Réponses préparées, sans IA. Rien n’est enregistré.",
  greeting:
    "Bonjour, je suis Pip ! Je veille sur cette bibliothèque. Demandez-moi comment elle fonctionne, ou donnez-moi un sujet et je vous le trouve.",
  greetingReading: "Vous lisez « {title} », alors je lis avec vous. Que puis-je faire pour vous ?",
  starters: ["Par où commencer ?", "Comment contribuer ?", "C’est gratuit ?", "Changer de langue"],
  readingActions: { next: "Suivant : {title}", quiz: "Testez-vous : {title}" },
  found: "Voici ce que la bibliothèque propose sur « {query} » :",
  alsoFound: "Ces pages peuvent aussi vous aider :",
  nothing:
    "Je n’ai pas de réponse à cela, et la bibliothèque n’a encore rien sur ce sujet. Essayez d’autres mots, ou demandez aux personnes de Learn X sur GitHub. Si vous connaissez le sujet, vous pourriez écrire la première page !",
  openSearch: "Chercher dans la bibliothèque",
  ignore:
    "le la les l un une des du de d au aux à ce c cet cette ces ça je j me moi mon ma mes vous votre vos il elle on nous est sont suis es être a ai as avez avoir y en et ou où ne n pas plus que qu qui quoi quel quelle quels quelles comment pourquoi quand dans sur pour par avec sans si se s peux peut puis pouvez voudrais veux faut faire fait montrez montre montrer donnez donner trouver cherche aime aimerais apprendre apprends étudier savoir comprendre quelque chose tout tous page pages sujet sujets bibliothèque site pip svp".split(" "),
  answers: {
    greeting: {
      keywords: ["bonjour", "bonsoir", "salut", "coucou", "hello", "hey"],
      reply: "Bonjour ! Demandez-moi comment fonctionne Learn X, ou donnez-moi un sujet comme Docker ou les matrices.",
      next: ["Par où commencer ?", "C’est quoi, Learn X ?"],
    },
    pip: {
      keywords: ["qui es tu", "qui êtes vous", "ton nom", "votre nom", "un robot", "un humain", "un bot"],
      reply:
        "Je suis Pip, un robot de papier. On m’a dessiné pour emperia.dev, et je tiens maintenant aussi compagnie à cette bibliothèque. Mes réponses sont écrites à l’avance : je suis un guide, pas une IA.",
      next: ["Pourquoi portez-vous des lunettes ?", "C’est quoi, Learn X ?"],
    },
    glasses: {
      keywords: ["lunettes", "livre", "que lisez vous", "que lis tu", "vous lisez", "tu lis"],
      reply: "Tant de leçons, et des lettres si petites ! Quand vous ouvrez une leçon, je sors mon livre pour que vous ne lisiez pas tout seul.",
      next: ["Par où commencer ?"],
    },
    about: {
      keywords: ["learn x", "c est quoi ce site", "à propos", "comment ça marche", "comment ça fonctionne", "que peut on faire"],
      reply:
        "Learn X est une bibliothèque ouverte de cours, de tutoriels, de parcours, de quiz et de PDF. Chaque page est un fichier sur GitHub : tout le monde peut en écrire une, et tout le monde peut l’améliorer.",
      action: "À propos de Learn X",
      next: ["C’est gratuit ?", "Qui est derrière ?", "Comment contribuer ?"],
    },
    emperia: {
      keywords: ["qui est derrière", "qui a fait", "qui a créé", "emperia", "entreprise", "société", "équipe"],
      reply:
        "Emperia Dot Dev, une entreprise de logiciels de Tunis, a lancé Learn X et s’occupe du site. Les connaissances viennent de la communauté, et les auteurs gardent leurs droits sur ce qu’ils écrivent.",
      action: "Voir emperia.dev",
      next: ["C’est quoi, Learn X ?", "Comment vous contacter ?"],
    },
    free: {
      keywords: ["gratuit*", "prix", "coûte", "coût", "payer", "payant*", "abonnement", "argent", "compte", "inscri*", "connexion", "connecter", "publicité*"],
      reply:
        "Tout est gratuit, et vous n’avez pas besoin de compte pour lire, faire les quiz ou télécharger les PDF. Il faut seulement un compte GitHub, gratuit lui aussi, pour contribuer.",
      next: ["Par où commencer ?", "Comment contribuer ?"],
    },
    explore: {
      keywords: ["que puis je apprendre", "qu est ce que je peux apprendre", "catégorie*", "thèmes", "parcourir", "explorer", "catalogue", "liste des", "tout voir"],
      reply: "La page Explorer montre toute la bibliothèque. Vous pouvez filtrer par type, par niveau et par étiquette, ou choisir une catégorie.",
      action: "Explorer la bibliothèque",
      next: ["Montrez-moi les cours", "Montrez-moi les quiz"],
    },
    courses: {
      keywords: ["cours", "leçon*", "formation*"],
      reply: "Un cours réunit des leçons dans un ordre précis, souvent avec des quiz à la fin. Les voici :",
      action: "Voir tous les cours",
      next: ["Par où commencer ?", "Montrez-moi les quiz"],
    },
    quizzes: {
      keywords: ["quiz", "tester", "exercice*", "entraîner", "entraînement", "pratiquer", "examen*"],
      reply:
        "Les quiz vous disent ce qui était juste et pourquoi, et vous pouvez les refaire autant que vous voulez. Beaucoup de cours ont aussi les leurs : regardez dans la liste à côté des leçons.",
      action: "Voir les quiz",
      next: ["Mes progrès sont-ils enregistrés ?"],
    },
    pdfs: {
      keywords: ["pdf", "pdfs", "livres", "télécharger", "téléchargement*", "imprimer", "hors ligne", "document*"],
      reply:
        "Les PDF s’ouvrent sur leur propre page, avec un bouton pour les télécharger. Certains font partie d’un cours : regardez sous Documents, à côté des leçons. Vous pouvez aussi imprimer n’importe quelle leçon depuis votre navigateur.",
      action: "Voir les livres et les PDF",
    },
    start: {
      keywords: ["par où commencer", "commencer", "débuter", "débutant*", "nouveau ici", "premiers pas", "conseil*", "recommand*", "facile*"],
      reply: "Choisissez une ressource de niveau débutant et lisez les leçons dans l’ordre. Si vous avez déjà un sujet en tête, dites-le-moi.",
      action: "Pour débuter",
      next: ["Que puis-je apprendre ?", "Montrez-moi les cours"],
    },
    search: {
      keywords: ["recherche", "rechercher", "chercher", "comment trouver"],
      reply: "Appuyez sur / n’importe où pour chercher dans les titres, les étiquettes et les textes. Les petites fautes de frappe ne gênent pas. Ou donnez-moi le sujet, et je cherche pour vous.",
      action: "Chercher dans la bibliothèque",
    },
    contribute: {
      keywords: ["contribu*", "ajouter", "écrire un cours", "écrire une leçon", "écrire une page", "publier un", "partager", "proposer", "participer", "vous aider"],
      reply:
        "Avec plaisir ! Sur la page Contribuer, vous répondez à trois questions, puis GitHub s’ouvre avec un modèle à remplir. Vous écrivez du texte simple avec quelques signes, le Markdown. Aucune programmation.",
      action: "Contribuer",
      next: ["Je n’ai jamais utilisé GitHub", "Dans quelle langue écrire ?", "Combien de temps cela prend-il ?"],
    },
    github: {
      keywords: ["github", "pull request*", "fork", "markdown", "jamais utilisé", "git"],
      reply:
        "GitHub est le site où se trouvent nos fichiers. Vous travaillez sur votre propre copie, appelée fork, puis vous proposez vos changements : c’est une pull request. Vous ne pouvez rien casser, et la page Contribuer explique chaque étape.",
      action: "Voir les étapes",
      next: ["Combien de temps cela prend-il ?", "Que puis-je publier ?"],
    },
    english: {
      keywords: ["dans quelle langue écrire", "écrire en", "en anglais", "en français", "dans ma langue", "traduction*", "mon anglais"],
      reply:
        "Écrivez en anglais, s’il vous plaît ; il n’a pas besoin d’être parfait. Une fois votre page acceptée, nous la traduisons en français, en arabe, en espagnol et en allemand.",
      action: "Comment contribuer",
      next: ["Combien de temps cela prend-il ?", "Changer de langue"],
    },
    review: {
      keywords: ["combien de temps", "relecture", "valid*", "quand sera", "accepté*", "que se passe t il après", "délai*"],
      reply:
        "Une vérification automatique répond en quelques minutes et indique ce qu’il faut corriger. Ensuite, une personne lit votre travail. Une fois acceptée, votre page est en ligne quelques minutes plus tard. Sans réponse après une semaine, laissez un commentaire.",
      next: ["Que puis-je publier ?", "Comment vous contacter ?"],
    },
    rights: {
      keywords: ["que puis je publier", "droit*", "ai je le droit", "manuel*", "plagi*", "autorisation", "quelqu un d autre"],
      reply:
        "Publiez ce que vous avez créé vous-même, ou ce que la licence vous permet de partager. « Téléchargeable gratuitement » ne suffit pas : mettez plutôt un lien. Et citez toujours vos sources.",
      action: "Lire les règles",
      next: ["Puis-je utiliser l’IA ?", "Puis-je réutiliser le contenu ?"],
    },
    licence: {
      keywords: ["réutilis*", "licence*", "creative commons", "mit", "utiliser le contenu", "utiliser ce contenu"],
      reply:
        "Chaque ressource indique sa licence en bas de page. Un texte sans licence est sous CC BY 4.0 : vous pouvez le réutiliser si vous citez l’auteur. Le code du site est sous licence MIT.",
      next: ["Que puis-je publier ?", "Le code est-il open source ?"],
    },
    ai: {
      keywords: ["ia", "chatgpt", "claude", "intelligence artificielle", "artificiel*", "généré*"],
      reply:
        "Les contributeurs peuvent utiliser des outils d’IA, mais ils répondent de chaque phrase. Nos traductions sont faites avec l’aide de l’IA : signalez-nous ce qui sonne faux. Moi, je ne suis pas une IA !",
      next: ["J’ai trouvé une erreur", "Qui êtes-vous ?"],
    },
    mistake: {
      keywords: ["erreur*", "faute*", "faux", "cassé*", "bug*", "ne marche pas", "ne fonctionne pas", "signaler", "corriger", "obsolète*"],
      reply:
        "Merci de nous le dire ! En bas de chaque page, « Suggérer une modification » vous permet de corriger vous-même. Vous pouvez aussi décrire le problème sur GitHub, et nous nous en occupons.",
      action: "Signaler un problème",
      next: ["Comment contribuer ?"],
    },
    language: {
      keywords: ["changer de langue", "langue*", "traduire", "français", "arabe", "espagnol", "allemand", "anglais"],
      reply:
        "Learn X existe en anglais, en français, en arabe, en espagnol et en allemand. Pour toute autre langue, le même menu ouvre une copie traduite par Google.",
      action: "Choisir une langue",
    },
    theme: {
      keywords: ["sombre", "clair", "thème", "nuit", "couleur*", "mode sombre", "lumineux"],
      reply: "Je peux passer du thème clair au thème sombre. Le site retient votre choix sur cet appareil.",
      action: "Changer de thème",
    },
    progress: {
      keywords: ["progrès", "progression", "certificat*", "diplôme*", "enregistré*", "sauvegard*", "favori*", "reprendre", "score*"],
      reply:
        "Comme il n’y a pas de compte, vos progrès et vos scores ne sont pas enregistrés, et il n’y a pas de certificat. Pour retrouver une leçon, ajoutez-la aux favoris de votre navigateur.",
      next: ["Montrez-moi les quiz", "Collectez-vous mes données ?"],
    },
    privacy: {
      keywords: ["vie privée", "données", "pist*", "cookie*", "collect*", "personnel*", "confidentialité", "rgpd"],
      reply:
        "Le site ne vous piste pas. Votre navigateur retient seulement le thème clair ou sombre, et ce que vous m’écrivez reste sur cette page. Si vous choisissez Google Traduction, Google voit ce que vous y lisez.",
      next: ["C’est gratuit ?", "Qui est derrière ?"],
    },
    source: {
      keywords: ["open source", "code source", "le code", "dépôt", "héberger", "ma propre copie"],
      reply: "Oui, tout est sur GitHub sous licence MIT. Vous pouvez lire le code, l’améliorer, ou copier le projet pour créer votre propre bibliothèque.",
      action: "Voir le code sur GitHub",
      next: ["Comment contribuer ?", "Puis-je réutiliser le contenu ?"],
    },
    contact: {
      keywords: ["contact*", "e mail", "email", "mail", "parler à", "joindre", "assistance", "écrire à"],
      reply:
        "Vous pouvez écrire à contact@emperia.dev. Pour une question sur une page ou une idée, GitHub convient mieux, car d’autres peuvent participer.",
      action: "Demander sur GitHub",
    },
    thanks: {
      keywords: ["merci*", "super", "génial", "parfait", "top", "cool"],
      reply: "Avec plaisir ! Je reste dans mon coin, avec mon livre.",
      next: ["Que puis-je apprendre ?"],
    },
    bye: {
      keywords: ["au revoir", "à bientôt", "bonne nuit", "bonne journée", "bye"],
      reply: "Au revoir, et bonne lecture !",
    },
  },
};

export default fr;
