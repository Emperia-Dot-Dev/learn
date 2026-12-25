---
translationOf: b3cdf3ebdc30
title: Jede Änderung testen
description: Führe die Formatierungsprüfung und die Tests bei jedem Push und Pull Request auf mehreren Node.js-Versionen aus, ohne die Abhängigkeiten jedes Mal herunterzuladen.
---

# Jede Änderung testen

Ein Workflow, der Hallo sagt, beweist, dass die Leitungen funktionieren. Jetzt soll er sich seinen Platz verdienen: Jeder Push auf `main` und jeder Pull Request soll beweisen, dass der Code formatiert ist und die Tests bestehen.

## Das Projekt

Du testest die Begrüßung des Servers aus Docker-Grundlagen, die in eine eigene Funktion verschoben wurde. Füge deinem Repository diese Dateien hinzu:

```js title="greet.js"
export function greet(name = "world") {
  return `Hello, ${name}!`;
}
```

```js title="greet.test.js"
import { test } from "node:test";
import assert from "node:assert/strict";
import { greet } from "./greet.js";

test("greets someone by name, or the world", () => {
  assert.equal(greet("Amira"), "Hello, Amira!");
  assert.equal(greet(), "Hello, world!");
});
```

```json title="package.json"
{
  "name": "hello-server",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test",
    "format": "prettier --check ."
  },
  "devDependencies": {
    "prettier": "^3.10.3"
  }
}
```

`node --test` ist der in Node.js eingebaute Test-Runner, und [Prettier](https://prettier.io/) prüft, ob jede Datei gleich formatiert ist, Workflows eingeschlossen. Füge eine `.gitignore` mit der Zeile `node_modules` hinzu und führe beides auf deinem Rechner aus, bevor du es automatisierst. `npm install` erstellt außerdem `package-lock.json`, das die genaue Version jeder Abhängigkeit festhält: Committe die Datei mit dem Rest, denn der Workflow braucht sie.

```bash
npm install && npm test && npm run format
```

## Der Workflow

```yaml title=".github/workflows/ci.yml"
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  format:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run format

  test:
    needs: format
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [24, 26]
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ matrix.node-version }}
          cache: npm
      - run: npm ci
      - run: npm test
```

Die Auslöser decken beide Wege ab, auf denen Code nach `main` gelangt. Pushes sind auf `main` beschränkt, denn sonst würde ein Branch mit offenem Pull Request bei jedem Push zweimal getestet.

`actions/setup-node` installiert die Node.js-Version, die du verlangst. Der Runner hat zwar schon eine, aber die wählt GitHub aus, und ein Upgrade, das du nicht geplant hast, sollte nie der Grund sein, warum dein Build rot wird. `with:` übergibt Eingaben an eine Action, so wie Argumente Werte an eine Funktion übergeben.

`npm ci` ist der Installationsbefehl für Maschinen. Er installiert genau das, was in der Lock-Datei steht, in ein leeres `node_modules` und bricht mit einem Fehler ab, wenn `package.json` und die Lock-Datei nicht zusammenpassen.

Jobs laufen gleichzeitig, es sei denn, einer braucht (`needs`) einen anderen. Hier wartet `test` auf `format` und wird übersprungen, wenn `format` fehlschlägt: Es lohnt sich nicht, für minutenlange Tests zu bezahlen, wenn eine Prüfung von wenigen Sekunden schon fehlgeschlagen ist.

## Die Abhängigkeiten zwischenspeichern

`cache: npm` lässt `setup-node` den Download-Cache von npm am Ende eines Jobs speichern und am Anfang des nächsten wiederherstellen. Der Cache-Schlüssel enthält einen Hash von `package-lock.json`, eine geänderte Abhängigkeit beginnt also einen neuen Cache. `node_modules` selbst wird nicht zwischengespeichert: `npm ci` baut es weiterhin auf, aber aus Dateien auf dem Runner statt aus dem Netz. Pull Requests können die Caches wiederherstellen, die auf `main` entstanden sind, und GitHub löscht einen Cache, den 7 Tage lang niemand verwendet hat. Da alle, die einen Pull Request öffnen können, sie lesen können, schreib nie ein Token oder ein Passwort in einen zwischengespeicherten Ordner.

## Ein Job, mehrere Versionen

`strategy.matrix` führt denselben Job einmal für jeden Wert aus. Mit `node-version: [24, 26]` gibt es zwei Test-Jobs, `test (24)` und `test (26)`, die nebeneinander laufen. `${{ matrix.node-version }}` ist ein **Ausdruck**: GitHub ersetzt ihn durch den Wert für den aktuellen Job, bevor der Schritt läuft. Jeder weitere Schlüssel vervielfacht die Jobs, mit `os: [ubuntu-latest, windows-latest]` wären es also vier.

Standardmäßig gilt für eine Matrix **fail fast**: Sobald einer ihrer Jobs fehlschlägt, bricht GitHub die anderen ab. Das spart Zeit, verbirgt aber, ob das Problem jede Version betrifft. Füge unter `strategy` die Zeile `fail-fast: false` hinzu, wenn du jedes Ergebnis sehen willst.

## Die Prüfungen verpflichtend machen

Ein rotes Kreuz hält niemanden vom Mergen ab. Öffne **Settings > Rules > Rulesets**, erstelle ein Branch-Ruleset für `main`, aktiviere **Require status checks to pass** und füge `format`, `test (24)` und `test (26)` hinzu. Ein Pull Request lässt sich dann erst mergen, wenn alle drei grün sind.

## Probier es selbst

1. Ändere auf einem neuen Branch die erwartete Begrüßung im Test, öffne einen Pull Request und sieh zu, wie die Prüfung fehlschlägt. Behebe den Fehler und pushe erneut.
2. Rücke die Zeile `return` in `greet.js` mit vier statt zwei Leerzeichen ein. Welcher Job schlägt fehl, und was passiert mit den Test-Jobs?
3. Füge der Matrix `22` hinzu. Wie viele Test-Jobs laufen jetzt, und bestehen sie alle?

Wenn du fertig bist, prüfe mit dem [Quiz](../quizzes/quiz.md), was du behalten hast.

Als Nächstes: [Secrets und Sicherheit](03-secrets-and-security.md).
