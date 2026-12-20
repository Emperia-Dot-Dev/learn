import type { Dictionary } from "./en";

const de: Dictionary = {
  meta: {
    tagline: "Lerne, was du willst. Teile, was du weißt.",
    description:
      "Eine offene Bibliothek mit Kursen, Tutorials, Lernpfaden, Quizzen und PDFs. Von der Community geschrieben, auf GitHub geprüft, für alle kostenlos.",
    explore: "Bibliothek entdecken",
    exploreDescription:
      "Alle Kurse, Tutorials, Lernpfade, Spickzettel, Quizze und PDFs auf Learn X durchstöbern und filtern.",
    contribute: "Mitmachen",
    contributeDescription:
      "Veröffentliche einen Kurs, ein Tutorial, ein Quiz oder ein PDF auf Learn X: mit einem Ordner und einem Pull Request, ohne Code und ohne neues Konto.",
    about: "Über uns",
    aboutDescription:
      "Warum es Learn X gibt, wie es ohne Datenbank funktioniert und was es mit Emperia Dot Dev zu tun hat.",
    category: { one: "{count} Lernmaterial zu {title}.", other: "{count} Lernmaterialien zu {title}." },
  },

  common: {
    skip: "Zum Inhalt springen",
    home: "Learn X, Startseite",
    mainNavigation: "Hauptmenü",
    explore: "Entdecken",
    contribute: "Mitmachen",
    about: "Über uns",
    menu: "Menü",
    github: "Learn X auf GitHub",
    theme: "Zwischen hellem und dunklem Design wechseln",
    breadcrumb: "Navigationspfad",
    library: "Bibliothek",
    resources: { one: "{count} Beitrag", other: "{count} Beiträge" },
    updated: "Stand: {date}",
  },

  language: {
    button: "Sprache: {name}",
    translateTo: "Übersetzen in",
    other: "Andere Sprache",
    choose: "Sprache wählen",
    translate: "Übersetzen",
    note: "Google übersetzt die Seite automatisch, in einer eigenen Kopie dieser Website. Google kann sehen, was du dort liest.",
  },

  pip: {
    open: "Frag Pip, deinen Guide",
    hint: "Neu hier? Ich bin Pip. Frag mich alles über diese Bibliothek.",
  },

  footer: {
    motto: "Wissen gehört allen.",
    project: "Learn X ist ein Open-Source-Projekt von [Emperia Dot Dev], das gemeinsam mit der Community entsteht.",
    library: "Bibliothek",
    exploreAll: "Alles entdecken",
    writingGuide: "Schreibleitfaden",
    takePart: "Mitmachen",
    contribute: "Etwas beitragen",
    suggest: "Thema vorschlagen",
    review: "Offene Pull Requests prüfen",
    contributors: "Mitwirkende",
    projectTitle: "Projekt",
    source: "Quellcode auf GitHub",
    handbook: "Handbuch für Mitwirkende",
    license: "MIT-Lizenz (Code)",
  },

  search: {
    open: "Suchen",
    hero: "Kurse, Lektionen, Themen suchen",
    dialog: "Learn X durchsuchen",
    label: "Kurse, Lektionen und Themen suchen",
    placeholder: "Docker, Eigenwerte, C++ …",
    close: "Suche schließen",
    results: "Ergebnisse",
    count: { one: "{count} Ergebnis", other: "{count} Ergebnisse" },
    failed:
      "Die Suche konnte nicht geladen werden. Prüfe deine Verbindung und tippe noch einmal, oder [stöbere in der Bibliothek].",
    nothing: "Zu „{query}“ gibt es hier noch nichts.",
    writeIt: "Kennst du dich damit aus? [Schreib den ersten Beitrag].",
    categories: "Oder beginne mit einer Kategorie",
    kinds: { category: "Kategorie", lesson: "Lektion", quiz: "Quiz", document: "PDF" },
  },

  types: {
    course: {
      label: "Kurs",
      plural: "Kurse",
      description: "Lektionen in durchdachter Reihenfolge, mit Quizzen und PDFs.",
    },
    tutorial: {
      label: "Tutorial",
      plural: "Tutorials",
      description: "Eine Anleitung, die zu einem bestimmten Ergebnis führt.",
    },
    documentation: {
      label: "Dokumentation",
      plural: "Dokumentationen",
      description: "Referenzen und Notizen zum Nachschlagen.",
    },
    roadmap: { label: "Lernpfad", plural: "Lernpfade", description: "Was du lernen solltest, und in welcher Reihenfolge." },
    cheatsheet: { label: "Spickzettel", plural: "Spickzettel", description: "Das Wichtigste zu einem Thema, kurz gefasst." },
    book: {
      label: "Buch oder PDF",
      plural: "Bücher und PDFs",
      description: "Ein Dokument zum Online-Lesen oder Herunterladen.",
    },
    problems: {
      label: "Aufgabensammlung",
      plural: "Aufgabensammlungen",
      description: "Übungen und knifflige Aufgaben zum Trainieren.",
    },
    quiz: { label: "Quiz", plural: "Quizze", description: "Multiple-Choice-Fragen mit Erklärungen." },
    project: { label: "Projekt", plural: "Projekte", description: "Eine praktische Aufgabe, bei der etwas Echtes entsteht." },
  },

  levels: {
    Beginner: "Einstieg",
    Intermediate: "Mittelstufe",
    Advanced: "Fortgeschritten",
  },

  browser: {
    word: "Nach Wort filtern",
    type: "Art",
    allTypes: "Alle Arten",
    level: "Niveau",
    allLevels: "Alle Niveaus",
    tag: "Schlagwort",
    allTags: "Alle Schlagwörter",
    sort: "Sortieren nach",
    byTitle: "Titel, A bis Z",
    byUpdate: "Zuletzt aktualisiert",
    filtered: "{total}, davon {shown} angezeigt",
    clear: "Filter zurücksetzen",
    nothing: "Kein Beitrag passt zu diesen Filtern. Entferne einen oder [ergänze, was fehlt].",
  },

  home: {
    title: ["Lerne, was du willst.", "Teile, was du weißt."],
    intro:
      "Eine offene Bibliothek mit Kursen, Tutorials, Quizzen und PDFs. Jede Seite ist eine Datei auf GitHub. Deshalb können alle neue Seiten schreiben und vorhandene besser machen.",
    browse: "Zur Bibliothek",
    add: "Etwas beitragen",
    tree: "Ein Blick in die Bibliothek",
    yourTopic: "dein-thema",
    byCategory: "Nach Kategorie stöbern",
    featured: "Gut für den Anfang",
    recent: "Neu hinzugekommen",
    all: { one: "{count} Beitrag ansehen", other: "Alle {count} Beiträge" },
    publishTitle: ["Leg einen Ordner an.", "Fertig ist der Kurs."],
    publish:
      "Du musst hier kein Formular ausfüllen und kein Konto anlegen. Schreib in Markdown und öffne einen Pull Request. Sobald er übernommen ist, werden deine Dateien zu Seiten. Mit dem Code dieser Website kommst du nie in Berührung.",
    how: "So machst du mit",
    viewOnGitHub: "Auf GitHub ansehen",
    mapping: {
      course: "Die Kursseite, unter",
      lesson: "Die erste Lektion, in der Seitenleiste und in der Suche",
      quiz: "Ein interaktives Quiz mit Rückmeldung und Punktestand",
      pdf: "Eine Seite mit PDF-Anzeige und Download-Button",
    },
  },

  explore: {
    title: "Die Bibliothek",
    intro: "Alles, was die Community veröffentlicht hat. Wähle eine Kategorie oder grenze die Liste ein.",
    categories: "Kategorien",
    resources: "Beiträge",
    categoriesIn: "Kategorien in {title}",
    empty: "Noch nichts zu {title}",
    missing: "Was fehlt in {title}?",
    invite:
      "Alle können etwas beitragen. Ein Beitrag ist ein Ordner mit einer Markdown-Datei, und du kannst ihn direkt im Browser anlegen.",
    addHere: "Hier etwas beitragen",
  },

  reader: {
    overview: "Überblick",
    lessons: "Lektionen",
    quizzes: "Quizze",
    documents: "Dokumente",
    more: "Mehr",
    files: "Dateien",
    inThisFolder: "In diesem Ordner",
    related: "Passend dazu",
    tags: "Schlagwörter",
    quizHint: "Quiz",
    type: "Art",
    level: "Niveau",
    time: "Dauer",
    author: "Verfasst von",
    authors: "Verfasst von",
    start: "Mit „{title}“ beginnen",
    objectives: "Das kannst du danach",
    prerequisites: "Das brauchst du vorher",
    readDocument: "Dokument lesen",
    previousAndNext: "Zurück und weiter",
    previous: "Zurück",
    next: "Weiter",
    onThisPage: "Auf dieser Seite",
    pdfFrom: "Ein PDF aus „{title}“, {size}.",
    pdfLanguage: "Das Dokument ist auf Englisch.",
    download: "Herunterladen ({size})",
    downloadFile: "{name} herunterladen",
    newTab: "In neuem Tab öffnen",
    noEmbed:
      "Dieser Browser zeigt PDFs nicht innerhalb einer Seite an. Öffne das Dokument in einem eigenen Tab oder lade es herunter, um es später zu lesen.",
    suggestEdit: "Änderung vorschlagen",
    viewSource: "Quelltext auf GitHub ansehen",
    licence: "Lizenz: {name}.",
    noLicence: "Für diesen Beitrag ist keine Lizenz angegeben.",
    firstPublished: "Zuerst veröffentlicht auf [{host}].",
    lastUpdated: "Zuletzt aktualisiert am {date}.",
    contributors: "Mitwirkende:",
  },

  translation: {
    missing: "Diese Seite ist noch nicht übersetzt, deshalb liest du hier das englische Original.",
    missingAction: "Mit Google übersetzen",
    outdated: "Das englische Original wurde verbessert, seit diese Übersetzung entstanden ist.",
    outdatedAction: "Neueste Fassung lesen",
    credit: "Mithilfe von KI aus dem Englischen übersetzt.",
    original: "Original lesen",
    report: "Übersetzungsfehler melden",
  },

  markdown: {
    note: "Hinweis",
    tip: "Tipp",
    important: "Wichtig",
    warning: "Warnung",
    caution: "Vorsicht",
    sectionLink: "Link zu diesem Abschnitt",
    table: "Tabelle",
    copy: "Kopieren",
    copyCode: "Code kopieren",
    copied: "Kopiert",
    diagram: "Diagramm. Die Textfassung folgt.",
    diagramText: "Diagramm als Text",
    done: "Erledigt",
    toDo: "Offen",
  },

  quiz: {
    question: "Frage {number}",
    correct: "Richtig",
    incorrect: "Nicht ganz",
    selectAll: "Wähle alle zutreffenden Antworten aus.",
    yourAnswerCorrect: "Deine Antwort, richtig",
    correctAnswer: "Richtige Antwort",
    yourAnswer: "Deine Antwort",
    why: "Warum",
    score: "{score} von {total} richtig",
    perfect: "Alle Antworten sind richtig.",
    review: "Unten steht zu jeder Frage die richtige Antwort, und die Begründung, sofern es eine gibt.",
    retry: "Noch einmal",
    submit: "Antworten abgeben",
    checking: "Wird geprüft …",
    failed: "Die Antworten konnten nicht geladen werden. Prüfe deine Verbindung und gib sie noch einmal ab.",
    incomplete: {
      one: "{count} Frage ist noch offen.",
      other: "{count} Fragen sind noch offen.",
    },
    progress: "{done} von {total} beantwortet",
    noScript: "Zum Prüfen der Antworten wird JavaScript benötigt.",
  },

  builder: {
    what: "Was möchtest du teilen?",
    where: "Wo gehört es hin?",
    chooseCategory: "Kategorie wählen",
    newCategory: "Neue Kategorie",
    newCategoryName:
      "Name der neuen Kategorie, auf Englisch. Mit / legst du eine Kategorie innerhalb einer anderen an.",
    title: "Wie heißt es auf Englisch?",
    titlePlaceholder: "Kubernetes basics",
    preview: "Das wird angelegt",
    publishedAt: "Erscheint unter",
    write: "Auf GitHub schreiben",
    notReady: "Wähle zuerst Kategorie und Titel",
    hint: "Öffnet den Editor von GitHub mit der ausgefüllten Vorlage. Beim ersten Mal bittet dich GitHub, das Projekt zu forken. Falls der Editor danach leer ist, komm hierher zurück und drück den Button noch einmal.",
    copyTemplate: "Vorlage kopieren",
  },

  contribute: {
    title: "Du weißt etwas? Schreib es hier auf.",
    intro:
      "Ein Beitrag ist ein Ordner, in dem eine Markdown-Datei liegt. Du kannst ihn im Browser anlegen, ohne etwas zu installieren und ohne den Code dieser Website zu sehen.",
    start: "Beitrag beginnen",
    englishTitle: "Schreib auf Englisch. Wir übersetzen.",
    english:
      "Jeder Beitrag wird zuerst auf Englisch geschrieben, damit alle ihn prüfen und verbessern können. Sobald er übernommen ist, übersetzen wir ihn in die anderen Sprachen dieser Website. Dein Englisch muss nicht perfekt sein: Beim Durchsehen helfen wir dir damit.",
    stepsTitle: "Von hier bis zum Pull Request",
    stepsIntro:
      "Ein Pull Request ist ein Vorschlag: „Bitte nehmt diese Dateien auf.“ Wenn du noch nie einen gestellt hast, ist das hier ein guter Anfang.",
    steps: [
      {
        title: "Bei GitHub anmelden",
        text: "Auf GitHub liegen die Dateien dieser Website. Ein kostenloses Konto genügt.",
      },
      {
        title: "Den Editor öffnen",
        text: "Beantworte die drei Fragen oben und drück auf „Auf GitHub schreiben“. Beim ersten Mal möchte GitHub das Repository forken: Dabei entsteht deine eigene Kopie, in der du arbeitest. Stimm zu.",
      },
      {
        title: "Den Text der Vorlage ersetzen",
        text: "Schreib auf Englisch. Lass die Zeilen zwischen den beiden --- stehen, denn sie enthalten Titel und Beschreibung. Der Tab „Preview“ zeigt, wie der Rest aussehen wird.",
      },
      {
        title: "Auf „Commit changes“ drücken",
        text: "Danach auf „Propose changes“. Für weitere Lektionen, Bilder oder PDFs öffnest du denselben Ordner in deinem Fork und wählst „Add file“. Du kannst auch mehrere Dateien auf einmal hochladen.",
      },
      {
        title: "Den Pull Request öffnen",
        text: "Drück auf „Create pull request“ und füll das kurze Formular aus. Damit bittest du uns, deinen Ordner in die Bibliothek aufzunehmen.",
      },
    ],
    folderTitle: "Was in den Ordner gehört",
    folderIntro:
      "Eine Startdatei legt fest, was der Ordner ist. Alles andere ist freiwillig und kann später dazukommen.",
    table: {
      label: "Dateien im Ordner eines Beitrags",
      file: "Datei",
      required: "Nötig",
      purpose: "Zweck",
      oneOfThese: "Eine davon",
      optional: "Optional",
      makes: "Macht den Ordner zu einem Beitrag dieser Art: {type}",
      or: "{first} oder {second}",
      pdfs: "PDF-Dateien",
      images: "Bilder",
      modules: "Lektionen als nummerierte Markdown-Dateien",
      quizzes: "Interaktive Quizze",
      resources: "Links zum Weiterlesen",
      pdfsPurpose: "Auf der Seite lesbar und zum Herunterladen",
      imagesPurpose: "Für deine Seiten",
    },
    filesTitle: "So sehen die Dateien aus",
    filesIntro:
      "Markdown ist reiner Text mit ein paar Zeichen für Überschriften, Listen und Links. Der [Schreibleitfaden](/learn/learn-x/writing-guide) zeigt alles, was hier damit möglich ist, auch Formeln und Diagramme.",
    editorTitle: "Lieber im eigenen Editor?",
    editor:
      "[Forke das Repository] und arbeite auf deinem Computer. Bei größeren Kursen ist das einfacher, und du siehst sie in der Vorschau genau so, wie sie erscheinen werden. Die Vorschau braucht Node.js 20 oder neuer.",
    afterTitle: "Nach dem Einreichen",
    after: [
      {
        title: "Nach wenigen Minuten läuft eine Prüfung",
        text: "Sie sucht nach fehlenden Dateien, kaputten Links und Quizfragen ohne richtige Antwort. Wenn etwas nicht stimmt, nennt sie die Datei, die Zeile und die Lösung.",
      },
      {
        title: "Ein Mensch liest deinen Beitrag",
        text: "Vielleicht schlägt dir jemand aus unserem Team Änderungen vor. Das ist ein Gespräch und kein Examen.",
      },
      {
        title: "Dein Beitrag erscheint",
        text: "Sobald er übernommen ist, baut sich die Website neu auf. Deine Seiten stehen dann in der Navigation und in der Suche, mit deinem Namen.",
      },
      {
        title: "Wir übersetzen ihn",
        text: "Bis dahin sehen Lesende in anderen Sprachen deinen englischen Text.",
      },
    ],
    rulesTitle: "Worum wir dich bitten",
    rules: `- **Schreib auf Englisch.** Um die Übersetzungen kümmern wir uns, reich also bitte keine eigenen ein.
- **Schreib selbst oder hol dir die Erlaubnis.** Was man kostenlos herunterladen kann, darf man nicht automatisch weiterveröffentlichen. Das gilt vor allem für PDFs und Bücher.
- **Gib die Lizenz an.** Ohne Angabe erscheint dein eigener Text unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): Alle dürfen ihn weiterverwenden und müssen dich dabei nennen.
- **Nenne deine Quellen.** Zitiere und verlinke die Menschen, auf deren Arbeit du aufbaust, und nenne ihre Namen.
- **Prüfe deine Fakten und führe deinen Code aus.** Auch wenn dir eine KI geholfen hat, ist es dein Text, und du bist für jeden Satz verantwortlich.
- **Schreib für alle.** Beschreibe deine Bilder, erkläre Abkürzungen und verzichte auf „einfach“ und „offensichtlich“.`,
    handbook: "Handbuch für Mitwirkende lesen",
    readme: "README des Projekts",
    suggest: "Lieber ein Thema vorschlagen",
  },

  about: {
    title: "Eine Bibliothek, in der alle ein Regal aufstellen können.",
    intro:
      "Learn X ist eine kostenlose, quelloffene Sammlung von Lernmaterial. Geschrieben wird sie von den Menschen, die sie nutzen.",
    sections: [
      {
        title: "Warum es Learn X gibt",
        text: `Gute Erklärungen gibt es überall, aber sie gehen leicht verloren. Sie stecken in Vorlesungsskripten, die außerhalb des Kurses niemand öffnen kann, in Chats, die nach oben wegscrollen, und in Blogs, die mit ihrem Webspace verschwinden.

Wer darin einen Fehler findet, kann ihn meistens nicht beheben.

Open-Source-Software hat dieses Problem längst gelöst: Man veröffentlicht die Arbeit, alle dürfen Änderungen vorschlagen, und geprüft wird gemeinsam. Learn X überträgt diese Idee auf Lernmaterial.`,
      },
      {
        title: "Wie es funktioniert",
        text: `Es gibt keine Datenbank und keine Verwaltungsoberfläche. Die Bibliothek ist ein Ordner namens \`content\` in einem [GitHub-Repository]({github}).

- Ein Ordner ist eine Kategorie, und Ordner darin sind Unterkategorien.
- Ein Ordner mit einer Startdatei, zum Beispiel \`course.md\`, ist ein Beitrag.
- Wird eine Änderung angenommen, liest die Website den Ordner neu ein und baut sich neu auf.

Navigation, Suche, Quizze und PDF-Seiten entstehen alle aus diesen Dateien. Jede Seite verlinkt ihren Quelltext, und ihre gesamte Geschichte ist öffentlich.`,
      },
      {
        title: "In deiner Sprache",
        text: `Mitwirkende schreiben auf Englisch, damit alle alles prüfen können. Wir übersetzen die Bibliothek mithilfe von KI in andere Sprachen und korrigieren, was Lesende uns melden.

Eine Seite, die noch nicht übersetzt ist, erscheint auf Englisch. Für alle weiteren Sprachen öffnet das Menü oben eine von Google übersetzte Kopie.`,
      },
      {
        title: "Woran wir glauben",
        text: `**Wissen gehört allen.** Zum Lesen brauchst du kein Konto, es kostet nichts, und die Website verfolgt dich nicht.

**Mitmachen soll leicht sein.** Wer ein Dokument schreiben kann, kann auch einen Kurs veröffentlichen. Programmieren musst du dafür nicht können.

**Wer schreibt, verdient Anerkennung.** Jeder Beitrag nennt, wer ihn verfasst und wer daran mitgewirkt hat, und unter welcher Lizenz er steht.

**Nichts ist je fertig.** Wer einen Fehler bemerkt, kann ihn korrigieren, auf jeder Seite.`,
      },
      {
        title: "Learn X und Emperia Dot Dev",
        text: `[Emperia Dot Dev]({emperia}) ist ein Softwareunternehmen aus Tunis. Es hat Learn X gestartet und pflegt den Code.

Das Wissen gehört ihm nicht. Wer etwas schreibt, behält die Rechte daran, und der Code steht unter der [MIT-Lizenz]({license}). Alle können das gesamte Projekt forken und eine eigene Bibliothek betreiben.`,
      },
    ],
    contribute: "Etwas beitragen",
    explore: "Bibliothek entdecken",
  },

  notFound: {
    title: "Hier gibt es keine Seite",
    text: "Vielleicht wurde sie umbenannt, oder niemand hat sie bisher geschrieben. Durchsuche die Bibliothek oder schreib sie selbst.",
    report: "Kaputten Link melden",
  },
};

export default de;
