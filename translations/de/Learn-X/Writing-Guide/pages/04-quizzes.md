---
translationOf: 465921b6066a
title: Quizze
---

# Quizze

Ein Quiz ist eine Markdown-Datei mit Kontrollkästchen. Learn X macht daraus ein interaktives Quiz mit Rückmeldung, Punktestand und der Möglichkeit, es noch einmal zu versuchen.

```markdown title="quizzes/quiz.md"
---
title: Docker basics
---

## Question 1

Which command lists running containers?

- [ ] `docker images`
- [x] `docker ps`
- [ ] `docker pull`

Explanation: `docker ps` shows running containers only.
```

## Die Regeln

1. Jede Frage beginnt mit einer Überschrift (`##`).
2. Der Text zwischen der Überschrift und den Antworten ist die Frage. Er kann Code, Formeln und Bilder enthalten.
3. Die Antworten sind eine Liste von Kontrollkästchen. Markiere die richtigen mit `[x]`.
4. Alles nach den Antworten ist die Erklärung. Sie ist freiwillig und zugleich der nützlichste Teil.

Markierst du mehr als eine Antwort als richtig, erscheint der Hinweis, dass alle zutreffenden auszuwählen sind. Dann zählt nur genau die richtige Kombination.

## Wohin damit

| Datei | Ergebnis |
| --- | --- |
| `quiz.md` neben `course.md` | Ein Quiz am Ende des Kurses |
| `quizzes/anything.md` | Dasselbe, für mehrere Quizze |
| `modules/02-networking/quiz.md` | Ein Quiz zwischen den Lektionen |
| `quiz.md` allein in einem eigenen Ordner | Ein Quiz, das für sich allein steht |

In `modules/` muss der Dateiname `quiz.md` lauten oder auf `-quiz.md` enden.

## Gute Fragen schreiben

- **Frag nach dem Verständnis, nicht nach dem Wortlaut.** „Was passiert, wenn …“ ist besser als „Wie lautet die Definition von …“.
- **Mach falsche Antworten glaubwürdig.** Die besten sind Fehler, die Menschen wirklich machen.
- **Erkläre, warum, und auch, warum die verlockende Antwort falsch ist.** Genau dort wird gelernt.

Vor dem Abgeben bekommt niemand die Antworten zu sehen. Im Quelltext auf GitHub stehen sie natürlich offen: Das hier ist zum Üben da, nicht für Prüfungen.
