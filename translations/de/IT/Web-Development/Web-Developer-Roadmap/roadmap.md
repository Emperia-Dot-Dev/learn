---
translationOf: 02f06d152ab4
title: Lernpfad Webentwicklung
description: Ein Weg von deiner ersten HTML-Seite bis zur veröffentlichten Full-Stack-Anwendung, und was du vorerst auslassen kannst.
duration: 6 bis 12 Monate
tags: Web, HTML, CSS, JavaScript, Beruf
---

# Lernpfad Webentwicklung

Es gibt mehr zu lernen, als ein Mensch schaffen kann, und die meisten Listen machen es noch schlimmer, weil sie alles aufzählen. Diese hier ist absichtlich kurz. Folge ihr von oben nach unten und bau auf jeder Etappe etwas.

```mermaid
flowchart TD
    A[1. Seiten: HTML und CSS] --> B[2. Verhalten: JavaScript]
    B --> C[3. Werkzeuge: Git und das Terminal]
    C --> D[4. Oberflächen: ein Framework]
    C --> E[5. Server: eine Backend-Sprache]
    D --> F[6. Daten: SQL]
    E --> F
    F --> G[7. Ausliefern: Deployment und Monitoring]
```

## 1. Seiten

Lerne zuerst semantisches HTML, dann Layout mit CSS. Wenn das sitzt, profitierst du von allem, was später kommt.

- [ ] Überschriften, Listen, Links, Bilder, Tabellen und Formulare
- [ ] Das Box-Modell, Flexbox und Grid
- [ ] Responsives Design ohne Framework
- [ ] Tastaturbedienung und Beschriftungen: Barrierefreiheit jetzt zu lernen ist leichter, als sie später nachzurüsten

**Praxis:** eine Seite über ein Thema, das dir am Herzen liegt, auf dem Handy gut lesbar.

## 2. Verhalten

- [ ] Variablen, Funktionen, Arrays und Objekte
- [ ] Events und das DOM
- [ ] `fetch`, Promises und `async`/`await`
- [ ] Eine Fehlermeldung lesen und den Debugger benutzen

**Praxis:** ein kleines Werkzeug, das eine öffentliche API verwendet, zum Beispiel eine Wetterseite.

## 3. Werkzeuge

- [ ] Git: Commit, Branch, Merge, und wie man einen Fehler rückgängig macht
- [ ] GitHub: Pull Requests und Reviews
- [ ] Das Terminal: sich zurechtfinden, Programme ausführen, [Dateirechte](../../DevOps/Linux-Permissions/cheatsheet.md)

**Praxis:** nichts Neues. Stell die ersten beiden Projekte auf GitHub. Danach kannst du [hier etwas beitragen](/contribute): Dafür brauchst du genau diese Fähigkeiten.

## 4. Oberflächen

Entscheide dich für **eines** von React, Vue oder Svelte, und bleib dabei. Die Ideen lassen sich übertragen: Komponenten, Zustand, und wie die Anzeige immer zu deinen Daten passt.

> [!TIP]
> Kannst du erklären, was dir das Framework abnimmt? Falls nicht, verbring noch zwei Wochen mit reinem JavaScript. Es wird sich auszahlen.

## 5. Server

Entscheide dich für **eine** Sprache. Mit JavaScript musst du eine Sprache weniger lernen. Auch Python, Go, PHP, Java und C# sind eine gute Wahl, und Stellen gibt es dafür genug.

- [ ] HTTP-Methoden, Header und [Statuscodes](../../Networking/HTTP-Status-Codes/quiz.md)
- [ ] Eine JSON-API, die anlegt, liest, ändert und löscht
- [ ] Sessions und das Hashen von Passwörtern
- [ ] Alles prüfen, was von außen kommt

**Praxis:** das Projekt [Link-Verkürzer](../Build-a-Link-Shortener/project.md).

## 6. Daten

- [ ] Tabellen, Schlüssel und Beziehungen
- [ ] `SELECT`, `JOIN`, `GROUP BY`
- [ ] Indizes, und wie du erkennst, ob einer verwendet wird
- [ ] Transaktionen

Beginne mit PostgreSQL oder SQLite. Greif erst dann zu etwas anderem, wenn du das Problem benennen kannst, das es löst.

## 7. Ausliefern

- [ ] Umgebungsvariablen und geheime Zugangsdaten
- [ ] [Container](../../DevOps/Docker/course.md)
- [ ] Tests, die bei jedem Pull Request laufen
- [ ] Logs, und ein Alarm, wenn die Website ausfällt

**Praxis:** Veröffentliche dein Projekt, gib die Adresse fünf Leuten und sieh ihnen dabei zu, wie sie es benutzen.

## Was du vorerst auslassen kannst

Microservices, Kubernetes, GraphQL und Bibliotheken zur Zustandsverwaltung lösen Probleme, die du noch nicht hast. Wenn es so weit ist, wirst du es merken.
