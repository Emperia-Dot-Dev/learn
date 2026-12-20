import type { Knowledge } from "./types";

const de: Knowledge = {
  name: "Pip",
  title: "Pip, dein Guide",
  status: "antwortet sofort",
  restart: "Neu beginnen",
  close: "Schließen",
  inputLabel: "Stell Pip eine Frage",
  placeholder: "Frage oder Thema",
  send: "Senden",
  typing: "Pip schreibt",
  disclaimer: "Vorbereitete Antworten, keine KI. Nichts wird gespeichert.",
  greeting: "Hallo, ich bin Pip! Ich passe auf diese Bibliothek auf. Frag mich, wie sie funktioniert, oder nenn mir ein Thema und ich suche es dir heraus.",
  greetingReading: "Du liest gerade „{title}“, also lese ich mit. Was kann ich für dich tun?",
  starters: ["Wo fange ich an?", "Wie kann ich mitmachen?", "Ist es kostenlos?", "Sprache ändern"],
  readingActions: { next: "Weiter: {title}", quiz: "Teste dich: {title}" },
  found: "Das hat die Bibliothek zu „{query}“:",
  alsoFound: "Diese Seiten helfen vielleicht auch:",
  nothing:
    "Darauf habe ich keine Antwort, und die Bibliothek hat noch nichts dazu. Versuch es mit anderen Wörtern, oder frag die Menschen hinter Learn X auf GitHub. Wenn du dich auskennst, könntest du die erste Seite schreiben!",
  openSearch: "Bibliothek durchsuchen",
  ignore:
    "der die das den dem des ein eine einen einem einer eines und oder nicht kein keine ich mich mir mein meine meinen du dich dir dein deine er sie es wir uns ihr euch ist sind bin bist war sein hat habe hast haben gibt in im an am auf aus bei mit von vom zu zum zur für über um nach ohne was wer wie wo wann warum wieso welche welcher welches kann kannst können möchte will muss soll zeig zeige zeigt finde finden such suche etwas alles mal bitte lernen lerne lernt studieren wissen verstehen seite seiten thema themen bibliothek website webseite pip auch nur".split(" "),
  answers: {
    greeting: {
      keywords: ["hallo", "hi", "hey", "guten tag", "guten morgen", "guten abend", "moin", "servus"],
      reply: "Hallo! Frag mich, wie Learn X funktioniert, oder nenn mir ein Thema wie Docker oder Matrizen.",
      next: ["Wo fange ich an?", "Was ist Learn X?"],
    },
    pip: {
      keywords: ["wer bist du", "was bist du", "dein name", "wie heißt du", "ein roboter", "ein bot", "ein mensch"],
      reply:
        "Ich bin Pip, ein Roboter aus Papier. Ich wurde für emperia.dev gezeichnet und leiste jetzt auch dieser Bibliothek Gesellschaft. Meine Antworten sind vorbereitet: Ich bin ein Guide, keine KI.",
      next: ["Warum trägst du eine Brille?", "Was ist Learn X?"],
    },
    glasses: {
      keywords: ["brille", "was liest du", "liest du", "dein buch"],
      reply: "So viele Lektionen, und so kleine Buchstaben! Wenn du eine Lektion öffnest, hole ich mein Buch heraus, damit du nicht allein liest.",
      next: ["Wo fange ich an?"],
    },
    about: {
      keywords: ["learn x", "was ist das hier", "über diese seite", "wie funktioniert das", "wie funktioniert es", "was kann ich hier"],
      reply:
        "Learn X ist eine offene Bibliothek mit Kursen, Tutorials, Lernpfaden, Quizzen und PDFs. Jede Seite ist eine Datei auf GitHub: Alle können eine schreiben, und alle können sie verbessern.",
      action: "Über Learn X",
      next: ["Ist es kostenlos?", "Wer steckt dahinter?", "Wie kann ich mitmachen?"],
    },
    emperia: {
      keywords: ["wer steckt dahinter", "wer hat das", "wer betreibt", "emperia", "firma", "unternehmen", "team"],
      reply:
        "Emperia Dot Dev, ein Softwareunternehmen aus Tunis, hat Learn X gestartet und betreut die Website. Das Wissen kommt aus der Community, und wer schreibt, behält die Rechte am eigenen Text.",
      action: "emperia.dev besuchen",
      next: ["Was ist Learn X?", "Wie erreiche ich euch?"],
    },
    free: {
      keywords: ["kostenlos*", "gratis", "kosten", "kostet", "preis*", "bezahlen", "zahlen", "abo", "geld", "konto", "account", "anmelden", "registrier*", "werbung"],
      reply:
        "Alles ist kostenlos, und zum Lesen, für Quizze und für PDFs brauchst du kein Konto. Nur wenn du mitmachen willst, brauchst du ein ebenfalls kostenloses GitHub-Konto.",
      next: ["Wo fange ich an?", "Wie kann ich mitmachen?"],
    },
    explore: {
      keywords: ["was kann ich lernen", "kategorie*", "stöbern", "entdecken", "katalog", "liste der", "alles zeigen", "welche themen"],
      reply: "Die Seite „Entdecken“ zeigt die ganze Bibliothek. Du kannst nach Art, Niveau und Schlagwort filtern oder eine Kategorie wählen.",
      action: "Bibliothek entdecken",
      next: ["Zeig mir die Kurse", "Zeig mir die Quizze"],
    },
    courses: {
      keywords: ["kurs", "kurse", "kursen", "lektion", "lektionen", "unterricht"],
      reply: "Ein Kurs besteht aus Lektionen in fester Reihenfolge, meist mit Quizzen am Ende. Hier sind sie:",
      action: "Alle Kurse",
      next: ["Wo fange ich an?", "Zeig mir die Quizze"],
    },
    quizzes: {
      keywords: ["quiz", "quizze", "quizzen", "testen", "übung*", "üben", "aufgaben", "prüfung*"],
      reply:
        "Quizze sagen dir, was richtig war und warum, und du kannst sie beliebig oft wiederholen. Viele Kurse haben auch eigene: Schau in die Liste neben den Lektionen.",
      action: "Zu den Quizzen",
      next: ["Wird mein Fortschritt gespeichert?"],
    },
    pdfs: {
      keywords: ["pdf", "pdfs", "buch", "bücher", "herunterladen", "download*", "drucken", "offline", "dokument*"],
      reply:
        "PDFs öffnen sich auf einer eigenen Seite mit einem Knopf zum Herunterladen. Manche gehören zu einem Kurs: Schau unter „Dokumente“ neben den Lektionen. Jede Lektion kannst du auch im Browser drucken.",
      action: "Bücher und PDFs",
    },
    start: {
      keywords: ["wo fange ich an", "anfangen", "anfang", "anfänger*", "beginnen", "einstieg", "neu hier", "erste schritte", "empfehl*", "empfiehlst", "einfach*"],
      reply: "Nimm etwas mit dem Niveau „Einstieg“ und lies die Lektionen der Reihe nach. Wenn du schon ein Thema im Kopf hast, nenn es mir.",
      action: "Für den Einstieg",
      next: ["Was kann ich lernen?", "Zeig mir die Kurse"],
    },
    search: {
      keywords: ["durchsuchen", "suchfunktion", "wie finde ich"],
      reply: "Drück irgendwo die Taste /, um Titel, Schlagwörter und Texte zu durchsuchen. Kleine Tippfehler stören nicht. Oder nenn mir das Thema, dann suche ich für dich.",
      action: "Bibliothek durchsuchen",
    },
    contribute: {
      keywords: ["mitmachen", "beitragen", "beitrag*", "hinzufügen", "kurs schreiben", "seite schreiben", "lektion schreiben", "veröffentlichen kann ich", "hochladen", "teilen", "einreichen", "euch helfen", "mithelfen"],
      reply:
        "Wie schön! Auf der Seite „Mitmachen“ beantwortest du drei Fragen, dann öffnet sich GitHub mit einer Vorlage zum Ausfüllen. Du schreibst einfachen Text mit ein paar Zeichen, genannt Markdown. Programmieren musst du nicht.",
      action: "Mitmachen",
      next: ["Ich habe GitHub noch nie benutzt", "In welcher Sprache schreibe ich?", "Wie lange dauert es?"],
    },
    github: {
      keywords: ["github", "pull request*", "fork", "markdown", "noch nie benutzt", "git"],
      reply:
        "Auf GitHub liegen unsere Dateien. Du arbeitest in deiner eigenen Kopie, einem Fork, und schlägst dann deine Änderungen vor: Das ist ein Pull Request. Du kannst nichts kaputt machen, und die Seite „Mitmachen“ erklärt jeden Schritt.",
      action: "Schritte ansehen",
      next: ["Wie lange dauert es?", "Was darf ich veröffentlichen?"],
    },
    english: {
      keywords: ["in welcher sprache schreibe ich", "in welcher sprache", "auf englisch", "auf deutsch", "in meiner sprache", "übersetzung*", "mein englisch"],
      reply:
        "Schreib bitte auf Englisch, es muss nicht perfekt sein. Sobald deine Seite aufgenommen ist, übersetzen wir sie ins Französische, Arabische, Spanische und Deutsche.",
      action: "So machst du mit",
      next: ["Wie lange dauert es?", "Sprache ändern"],
    },
    review: {
      keywords: ["wie lange dauert", "wie lange", "prüfen", "freigabe", "wann ist", "wann wird", "was passiert danach"],
      reply:
        "Eine automatische Prüfung antwortet in wenigen Minuten und nennt, was zu korrigieren ist. Dann liest ein Mensch deine Arbeit. Nach der Aufnahme ist deine Seite wenige Minuten später online. Wenn nach einer Woche niemand geantwortet hat, schreib einen Kommentar.",
      next: ["Was darf ich veröffentlichen?", "Wie erreiche ich euch?"],
    },
    rights: {
      keywords: ["was darf ich veröffentlichen", "darf ich veröffentlichen", "urheberrecht*", "erlaubt", "plagiat*", "erlaubnis", "von anderen", "lehrbuch*"],
      reply:
        "Veröffentliche, was du selbst gemacht hast oder was die Lizenz zu teilen erlaubt. „Kostenlos herunterladbar“ reicht nicht: Setz dann lieber einen Link. Und nenn immer deine Quellen.",
      action: "Regeln lesen",
      next: ["Darf ich KI benutzen?", "Darf ich die Inhalte weiterverwenden?"],
    },
    licence: {
      keywords: ["weiterverwenden", "wiederverwenden", "lizenz*", "creative commons", "mit lizenz", "inhalte verwenden", "inhalte nutzen"],
      reply:
        "Jeder Beitrag nennt seine Lizenz am Ende der Seite. Text ohne Angabe steht unter CC BY 4.0: Du darfst ihn weiterverwenden, wenn du die Urheberin oder den Urheber nennst. Der Code der Website steht unter der MIT-Lizenz.",
      next: ["Was darf ich veröffentlichen?", "Ist der Code Open Source?"],
    },
    ai: {
      keywords: ["ki", "ai", "chatgpt", "claude", "künstliche intelligenz", "künstlich*", "generiert*"],
      reply:
        "Wer mitmacht, darf KI-Werkzeuge benutzen, steht aber für jeden Satz ein. Unsere Übersetzungen entstehen mithilfe von KI, also melde bitte, was falsch klingt. Ich selbst bin keine KI!",
      next: ["Ich habe einen Fehler gefunden", "Wer bist du?"],
    },
    mistake: {
      keywords: ["fehler*", "falsch*", "tippfehler", "kaputt", "funktioniert nicht", "geht nicht", "melden", "korrigieren", "veraltet*"],
      reply:
        "Danke, dass du Bescheid sagst! Am Ende jeder Seite kannst du mit „Änderung vorschlagen“ selbst korrigieren. Du kannst das Problem auch auf GitHub beschreiben, dann kümmern wir uns darum.",
      action: "Problem melden",
      next: ["Wie kann ich mitmachen?"],
    },
    language: {
      keywords: ["sprache ändern", "sprache*", "übersetzen", "französisch", "arabisch", "spanisch", "deutsch", "englisch"],
      reply:
        "Learn X gibt es auf Englisch, Französisch, Arabisch, Spanisch und Deutsch. Für jede andere Sprache öffnet dasselbe Menü eine von Google übersetzte Kopie.",
      action: "Sprache wählen",
    },
    theme: {
      keywords: ["dunkel*", "hell*", "nachtmodus", "dark mode", "dunkelmodus", "farbe*", "design"],
      reply: "Ich kann zwischen hellem und dunklem Design wechseln. Die Website merkt sich deine Wahl auf diesem Gerät.",
      action: "Design wechseln",
    },
    progress: {
      keywords: ["fortschritt*", "zertifikat*", "zeugnis", "gespeichert", "speichern", "lesezeichen", "weitermachen", "punkte", "punktestand"],
      reply:
        "Es gibt keine Konten, daher werden Fortschritt und Ergebnisse nicht gespeichert, und es gibt keine Zertifikate. Um zu einer Lektion zurückzukehren, setz ein Lesezeichen im Browser.",
      next: ["Zeig mir die Quizze", "Sammelt ihr meine Daten?"],
    },
    privacy: {
      keywords: ["datenschutz", "daten", "tracking", "cookie*", "sammelt", "persönlich*", "dsgvo", "privatsphäre"],
      reply:
        "Die Website verfolgt dich nicht. Dein Browser merkt sich nur das helle oder dunkle Design, und was du mir schreibst, bleibt auf dieser Seite. Wenn du Google Übersetzer wählst, sieht Google, was du dort liest.",
      next: ["Ist es kostenlos?", "Wer steckt dahinter?"],
    },
    source: {
      keywords: ["open source", "quellcode", "der code", "code der", "repository", "eigene kopie", "selbst hosten"],
      reply: "Ja, alles liegt unter der MIT-Lizenz auf GitHub. Du kannst den Code lesen, verbessern oder das Projekt kopieren und deine eigene Bibliothek betreiben.",
      action: "Code auf GitHub",
      next: ["Wie kann ich mitmachen?", "Darf ich die Inhalte weiterverwenden?"],
    },
    contact: {
      keywords: ["kontakt*", "erreiche ich euch", "e mail", "email", "mail", "mit jemandem", "hilfe von"],
      reply: "Du kannst an contact@emperia.dev schreiben. Für Fragen zu einer Seite oder für Ideen ist GitHub besser, weil dort auch andere mitreden können.",
      action: "Auf GitHub fragen",
    },
    thanks: {
      keywords: ["danke*", "super", "toll", "perfekt", "klasse", "cool", "prima"],
      reply: "Gern! Ich bin hier in meiner Ecke, mit meinem Buch.",
      next: ["Was kann ich lernen?"],
    },
    bye: {
      keywords: ["tschüss", "auf wiedersehen", "bis bald", "bis später", "gute nacht", "ciao"],
      reply: "Bis bald, und viel Spaß beim Lernen!",
    },
  },
};

export default de;
