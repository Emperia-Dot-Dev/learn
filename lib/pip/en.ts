import type { Knowledge } from "./types";

const en: Knowledge = {
  name: "Pip",
  title: "Pip, your guide",
  status: "answers instantly",
  restart: "Start over",
  close: "Close",
  inputLabel: "Ask Pip a question",
  placeholder: "Ask about Learn X, or name a topic",
  send: "Send",
  typing: "Pip is typing",
  disclaimer: "Prepared answers, no AI. Nothing is stored.",
  greeting: "Hi, I'm Pip! I look after this library. Ask me how it works, or name a topic and I'll find it for you.",
  greetingReading: "You're reading “{title}”, so I'm reading along. What can I do for you?",
  starters: ["Where do I start?", "How do I contribute?", "Is it free?", "Change the language"],
  readingActions: { next: "Next: {title}", quiz: "Test yourself: {title}" },
  found: "Here is what the library has on “{query}”:",
  alsoFound: "These pages may help too:",
  nothing:
    "I have no answer to that, and the library has nothing on it yet. Try other words, or ask the people behind Learn X on GitHub. If you know the subject, you could write the first page!",
  openSearch: "Search the library",
  ignore:
    "a an the i me my we you your it is are am be do does did can could would will shall may have has got there this that these those of to in on at for from with about into and or not no any some what which who where when why how tell show give find get want need like please learn learning teach study studying know understand something anything stuff page pages topic topics subject library site website pip".split(" "),
  answers: {
    greeting: {
      keywords: ["hi", "hello", "hey", "good morning", "good evening", "yo"],
      reply: "Hello! Ask me how Learn X works, or name a topic such as Docker or matrices and I'll look it up.",
      next: ["Where do I start?", "What is Learn X?"],
    },
    pip: {
      keywords: ["who are you", "what are you", "your name", "are you a robot", "are you a bot", "are you human"],
      reply:
        "I'm Pip, a paper robot. I was drawn for emperia.dev and now I also keep this library company. My answers are written in advance: I'm a guide, not an AI.",
      next: ["Why do you wear glasses?", "What is Learn X?"],
    },
    glasses: {
      keywords: ["glasses", "book", "are you reading", "what are you reading", "why do you read"],
      reply: "So many lessons, such small letters! When you open a lesson I take out my book, so that you're not reading alone.",
      next: ["Where do I start?"],
    },
    about: {
      keywords: ["what is learn x", "learn x", "what is this", "about this site", "how does it work", "how does this work", "what can i do here"],
      reply:
        "Learn X is an open library of courses, tutorials, roadmaps, quizzes and PDFs. Every page is a file on GitHub: anyone can write one, and anyone can improve it.",
      action: "About Learn X",
      next: ["Is it free?", "Who is behind it?", "How do I contribute?"],
    },
    emperia: {
      keywords: ["who is behind", "who made", "who runs", "who built", "emperia", "company", "owner", "team"],
      reply:
        "Emperia Dot Dev, a software company in Tunis, started Learn X and maintains it. The knowledge comes from the community, and authors keep the rights to what they write.",
      action: "Visit emperia.dev",
      next: ["What is Learn X?", "How can I contact you?"],
    },
    free: {
      keywords: ["free", "cost", "costs", "price", "pay", "paid", "subscription", "money", "account", "sign up", "register", "log in", "login", "ads"],
      reply: "Everything is free, and you don't need an account to read, take quizzes or download PDFs. You only need a free GitHub account if you want to contribute.",
      next: ["Where do I start?", "How do I contribute?"],
    },
    explore: {
      keywords: ["what can i learn", "topics", "categories", "subjects", "browse", "explore", "everything you have", "catalog*", "list of"],
      reply: "The Explore page shows the whole library. You can filter it by type, level and tag, or pick a category.",
      action: "Explore the library",
      next: ["Show me the courses", "Show me the quizzes"],
    },
    courses: {
      keywords: ["course", "courses", "class", "classes", "lesson", "lessons"],
      reply: "Courses have lessons in a fixed order, usually with quizzes at the end. Here they are:",
      action: "See all courses",
      next: ["Where do I start?", "Show me the quizzes"],
    },
    quizzes: {
      keywords: ["quiz", "quizzes", "test myself", "exercise*", "practice", "practise", "questions to answer", "exam*"],
      reply:
        "Quizzes tell you what was right and why, and you can repeat them as often as you like. Many courses also have their own quizzes: look in the list beside the lessons.",
      action: "See the quizzes",
      next: ["Do you save my progress?"],
    },
    pdfs: {
      keywords: ["pdf", "pdfs", "book", "books", "download*", "print*", "offline", "document*"],
      reply:
        "PDFs open on their own page, with a button to download them. Some belong to a course: look under Documents beside the lessons. You can also print any lesson from your browser.",
      action: "See books and PDFs",
    },
    start: {
      keywords: ["where do i start", "where should i start", "how do i start", "start", "begin*", "new here", "first steps", "recommend*", "easy"],
      reply: "Pick something marked “Beginner” and read the lessons in order. If you already have a topic in mind, just tell me what it is.",
      action: "Resources for beginners",
      next: ["What can I learn?", "Show me the courses"],
    },
    search: {
      keywords: ["search", "how do i find", "look for", "looking for"],
      reply: "Press / anywhere to search titles, tags and text. Small typing errors are fine. Or tell me the topic and I'll search for you.",
      action: "Search the library",
    },
    contribute: {
      keywords: ["contribut*", "add a course", "add a lesson", "add a resource", "write a course", "write a lesson", "write a page", "publish", "upload", "share my", "submit", "take part", "help you", "i can help"],
      reply:
        "Wonderful! On the Contribute page you answer three questions, then GitHub opens with a template to fill in. You write plain text with a few signs, called Markdown. No programming needed.",
      action: "Contribute",
      next: ["I have never used GitHub", "Which language do I write in?", "How long does it take?"],
    },
    github: {
      keywords: ["github", "pull request*", "fork", "markdown", "never used", "git"],
      reply:
        "GitHub is the site where our files live. You work on your own copy, called a fork, and then propose your changes: that is a pull request. Nothing can break, and the Contribute page explains each step.",
      action: "Show me the steps",
      next: ["How long does it take?", "What may I publish?"],
    },
    english: {
      keywords: ["which language do i write", "write in", "in english", "in my language", "translate my", "translation*", "my english"],
      reply: "Please write in English; it does not have to be perfect. Once your page is merged, we translate it into French, Arabic, Spanish and German.",
      action: "How to contribute",
      next: ["How long does it take?", "Change the language"],
    },
    review: {
      keywords: ["how long does it take", "how long until", "review*", "approve*", "when will it be", "merge*", "what happens after"],
      reply:
        "An automatic check answers within minutes and names anything that needs fixing. Then a person reads your work. After it is accepted, your page is online a few minutes later. If nobody has replied after a week, leave a comment.",
      next: ["What may I publish?", "How can I contact you?"],
    },
    rights: {
      keywords: ["may i publish", "copyright*", "am i allowed", "textbook*", "plagiar*", "permission", "someone else"],
      reply:
        "Publish what you made yourself, or what its licence allows you to share. “Free to download” is not enough: link to such documents instead. And always name your sources.",
      action: "Read the rules",
      next: ["Can I use AI?", "Can I reuse the content?"],
    },
    licence: {
      keywords: ["reuse", "re use", "licence", "license", "licences", "creative commons", "mit", "use this in my", "use it in my"],
      reply:
        "Each resource names its licence at the end of the page. Text without one is under CC BY 4.0: you may reuse it if you credit the author. The code of the site is under the MIT License.",
      next: ["What may I publish?", "Is the code open source?"],
    },
    ai: {
      keywords: ["ai", "chatgpt", "claude", "artificial", "generated"],
      reply:
        "Contributors may use AI tools, but they answer for every sentence. Our translations are made with the help of AI, so please report anything that sounds wrong. I'm not an AI myself!",
      next: ["I found a mistake", "Who are you?"],
    },
    mistake: {
      keywords: ["mistake*", "error*", "wrong", "typo*", "broken", "bug*", "not work*", "report", "correct a", "fix a", "outdated"],
      reply:
        "Thank you for telling us! At the end of every page, “Suggest an edit” lets you correct it yourself. You can also describe the problem on GitHub and we'll take care of it.",
      action: "Report a problem",
      next: ["How do I contribute?"],
    },
    language: {
      keywords: ["change the language", "language*", "translate", "french", "arabic", "spanish", "german", "other language*", "in english please"],
      reply:
        "Learn X is available in English, French, Arabic, Spanish and German. For any other language, the same menu opens a copy translated by Google.",
      action: "Choose a language",
    },
    theme: {
      keywords: ["dark", "light", "theme", "night", "dark mode", "colour*", "color*", "bright"],
      reply: "I can switch between the light and the dark theme. The site remembers your choice on this device.",
      action: "Switch the theme",
    },
    progress: {
      keywords: ["progress", "certificate*", "diploma", "save my", "saved", "bookmark*", "continue where", "score*"],
      reply:
        "There are no accounts, so your progress and scores are not saved, and there are no certificates. To come back to a lesson, bookmark it in your browser.",
      next: ["Show me the quizzes", "Do you collect my data?"],
    },
    privacy: {
      keywords: ["privacy", "data", "track*", "cookie*", "collect*", "personal", "gdpr"],
      reply:
        "The site does not track you. Your browser only remembers your light or dark theme, and what you write to me stays on this page. If you choose Google Translate, Google can see what you read there.",
      next: ["Is it free?", "Who is behind it?"],
    },
    source: {
      keywords: ["open source", "source code", "the code", "code of this site", "repository", "self host*", "built with", "my own copy"],
      reply: "Yes, it's all on GitHub under the MIT License. You can read the code, improve it, or copy the project and run a library of your own.",
      action: "See the code on GitHub",
      next: ["How do I contribute?", "Can I reuse the content?"],
    },
    contact: {
      keywords: ["contact*", "email", "e mail", "mail", "talk to", "human", "a person", "reach", "support"],
      reply: "You can write to contact@emperia.dev. For questions about a page or an idea, GitHub is better, because others can join in.",
      action: "Ask on GitHub",
    },
    thanks: {
      keywords: ["thanks", "thank you", "thx", "great", "awesome", "perfect", "cool", "nice"],
      reply: "You're welcome! I'll be here in the corner with my book.",
      next: ["What can I learn?"],
    },
    bye: {
      keywords: ["bye", "goodbye", "see you", "good night"],
      reply: "Goodbye, and happy learning!",
    },
  },
};

export default en;
