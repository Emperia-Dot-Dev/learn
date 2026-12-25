---
translationOf: f6559f4b1b24
title: Was CI/CD ist
description: Warum Teams ihre Prüfungen automatisieren, wie ein Workflow aufgebaut ist und wie du deinen ersten ausführst.
---

# Was CI/CD ist

**Continuous Integration** (CI) bedeutet, kleine Änderungen oft zu mergen und jede davon automatisch zu prüfen. Eine Änderung, die den Build kaputt macht, fällt innerhalb von Minuten auf, solange sich die Person, die sie geschrieben hat, noch an sie erinnert, und nicht erst eine Woche später auf dem Rechner von jemand anderem.

**Continuous Delivery** (CD) geht einen Schritt weiter: Jede Änderung, die die Prüfungen besteht, wird verpackt und ist bereit für ein Release. So wird das Veröffentlichen zu einem kleinen Routineschritt. **Continuous Deployment** streicht auch diesen letzten Schritt, und jede Änderung, die die Prüfungen besteht, geht von selbst live.

Beide beruhen auf derselben Idee. Eine Maschine erledigt die wiederkehrende Arbeit, jedes Mal auf dieselbe Weise, und Menschen prüfen das Ergebnis.

## Die Teile eines Workflows

GitHub Actions liest **Workflow**-Dateien aus dem Ordner `.github/workflows/` deines Repositorys. Jede davon ist eine YAML-Datei mit drei Hauptteilen:

| Schlüssel | Was er festlegt |
| --- | --- |
| `on` | Welche **Ereignisse** den Workflow starten: ein Push, ein Pull Request, ein Zeitplan, ein Button |
| `jobs` | Die Arbeit, die zu tun ist. Jobs laufen gleichzeitig, wenn du nichts anderes angibst |
| `steps` | Die Befehle eines Jobs, der Reihe nach ausgeführt |

Jeder Job bekommt seinen eigenen **Runner**, eine frische virtuelle Maschine, die GitHub für diesen Job startet und danach wegwirft. Von einem früheren Lauf bleibt nichts übrig, und deshalb kannst du den Ergebnissen vertrauen. Es bedeutet aber auch, dass zwei Jobs keine Dateien teilen, es sei denn, du gibst sie weiter.

Ein Schritt macht eines von zwei Dingen:

- `run:` führt Shell-Befehle auf dem Runner aus, so wie du es in einem Terminal tun würdest.
- `uses:` führt eine **Action** aus, ein wiederverwendbares Stück Automatisierung, das jemand veröffentlicht hat. `actions/checkout` zum Beispiel kopiert dein Repository auf den Runner.

## Dein erster Workflow

Lege diese Datei in deinem Repository an, committe sie und pushe:

```yaml title=".github/workflows/hello.yml"
name: Hello

on:
  push:
  workflow_dispatch:

jobs:
  greet:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - name: List the files
        run: ls -la

      - name: Say hello
        run: |
          echo "Hello, $GITHUB_ACTOR."
          echo "This run was started by a $GITHUB_EVENT_NAME event on $GITHUB_REF_NAME."
```

Stück für Stück:

- `on: push` startet den Workflow bei jedem Push, auf jeden Branch und jedes Tag. `workflow_dispatch` fügt einen Button **Run workflow** hinzu, damit du ihn auch von Hand starten kannst.
- `greet` ist die ID des Jobs. Du wählst sie selbst, und über sie verweisen andere Teile der Datei auf den Job.
- `runs-on: ubuntu-latest` fordert einen Linux-Runner an, den GitHub bereitstellt. GitHub stellt `latest` von Zeit zu Zeit auf ein neueres Ubuntu-Release um. Gib eine Version wie `ubuntu-24.04` an, wenn sie fest bleiben soll.
- `actions/checkout@v7` ist eine Action mit ihrer Version. `@v7` steht für das neueste Release von Version 7. Ohne diesen Schritt ist der Arbeitsordner des Runners leer.
- `name:` beschriftet einen Schritt in den Logs. Schritte ohne Namen werden mit ihrem Befehl beschriftet.
- Das `|` nach `run:` leitet ein Skript aus mehreren Zeilen ein. `GITHUB_ACTOR`, `GITHUB_EVENT_NAME` und `GITHUB_REF_NAME` sind Umgebungsvariablen, die GitHub in jedem Job setzt.

Jedes `run:` wird von bash mit `-e` ausgeführt, der Schritt bricht also beim ersten Befehl ab, der fehlschlägt. Ein fehlgeschlagener Schritt lässt seinen Job fehlschlagen, und die übrigen Schritte werden übersprungen.

## Wo du das Ergebnis siehst

Öffne den Tab **Actions** deines Repositorys. Dein Push hat einen **Lauf** des Workflows *Hello* erzeugt. Klick darauf, um seine Jobs zu sehen, klick auf den Job `greet`, um seine Schritte zu sehen, und klick auf einen Schritt, um sein Log aufzuklappen.

Zurück auf der Hauptseite des Repositorys erscheint neben dem letzten Commit ein kleines Symbol: ein Häkchen, wenn jeder Job bestanden hat, ein Kreuz, wenn einer fehlgeschlagen ist. Schlägt ein Job fehl, öffne ihn und suche den Schritt, der mit einem Kreuz markiert ist: Sein Log endet mit dem Fehler.

Wenn du die [GitHub CLI](https://cli.github.com/) verwendest, bekommst du dieselbe Liste mit einem einzigen Befehl in dein Terminal:

```bash
gh run list --limit 5
```

## Einen Workflow prüfen, bevor du ihn pushst

Ein Fehler in einer Workflow-Datei zeigt sich erst nach dem Push, als fehlgeschlagener Lauf. **actionlint** findet die meisten davon schon auf deinem eigenen Rechner. Führe es aus seinem offiziellen Image im Hauptverzeichnis deines Repositorys aus:

```bash
docker run --rm --volume "$PWD:/repo" --workdir /repo rhysd/actionlint:latest -color
```

Keine Ausgabe bedeutet keine Probleme. Schreib `step:` statt `steps:`, und es sagt dir genau, wo der Fehler steckt:

```text
.github/workflows/hello.yml:8:3: "steps" section is missing in job "greet" [syntax-check]
  |
8 |   greet:
  |   ^~~~~~
.github/workflows/hello.yml:10:5: unexpected key "step" for "job" section. expected one of "concurrency", "container", ... [syntax-check]
```

## Probier es selbst

1. Füge dem Schritt `Say hello` eine Zeile hinzu, die mit `$GITHUB_SHA` den Commit ausgibt. Pushe und finde die Zeile im Log.
2. Füge vor `Say hello` einen Schritt hinzu, der `exit 1` ausführt. Was passiert mit den Schritten danach, und was zeigt der Commit an?
3. Entferne den Schritt `actions/checkout` und pushe erneut. Was gibt `ls -la` jetzt aus, und warum?

Als Nächstes: [jeden Push und Pull Request testen](02-testing-every-change.md).
