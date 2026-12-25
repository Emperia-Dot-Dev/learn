---
translationOf: b00d677a38ed
title: Secrets und Sicherheit
description: Bewahre Zugangsdaten sicher auf, gib dem GITHUB_TOKEN nur die Rechte, die es braucht, und halte nicht vertrauenswürdigen Text aus deinen Shell-Skripten heraus.
---

# Secrets und Sicherheit

Ein Workflow führt Code auf einem Rechner aus, der deine Secrets lesen und oft auch in dein Repository schreiben kann. Wer ändern kann, was dieser Code tut, bekommt dieselbe Macht. In dieser Lektion geht es um die Gewohnheiten, die diese Macht in den richtigen Händen halten.

## Secrets und Variablen

Manche Werte dürfen nie committet werden: Passwörter, API-Schlüssel, eine Deployment-Adresse mit einem Token darin. Speichere sie unter **Settings > Secrets and variables > Actions > New repository secret**. GitHub verschlüsselt sie, niemand kann sie auf der Seite wieder auslesen, und in den Logs werden ihre Werte durch `***` ersetzt.

Ein Secret erreicht nur einen Schritt, der danach fragt. Übergib es über `env:`, dann liest der Befehl es wie jede andere Umgebungsvariable:

```yaml
      - name: Trigger a deploy
        env:
          DEPLOY_HOOK_URL: ${{ secrets.DEPLOY_HOOK_URL }}
        run: curl --fail --silent --show-error --request POST "$DEPLOY_HOOK_URL"
```

`--fail` sorgt dafür, dass curl mit einem Fehler endet, wenn der Server mit einem Fehlercode antwortet. So schlägt der Schritt fehl, statt stillschweigend zu bestehen.

Einstellungen, die nicht geheim sind, etwa die öffentliche Adresse deiner Website, kommen in den Tab **Variables** derselben Seite. Sie werden auf dieselbe Weise übergeben, als `${{ vars.APP_URL }}`, und erscheinen in den Logs so, wie sie sind.

Aus dieser Funktionsweise ergeben sich ein paar Regeln:

- Gib nie ein Secret aus. Die Maskierung sucht nach dem genauen Wert, ein Teil davon oder eine kodierte Kopie landet also im Klartext im Log. Aus demselben Grund speicherst du einen Wert pro Secret statt eines ganzen JSON-Blocks.
- Workflows, die ein Pull Request aus einem Fork startet, bekommen keine Secrets, abgesehen von einem `GITHUB_TOKEN` mit reinen Leserechten. Fremde können sie also nicht lesen, indem sie in ihrem Pull Request den Workflow ändern.
- Namen von Secrets dürfen nicht mit `GITHUB_` beginnen. Dieses Präfix ist reserviert.

## Das GITHUB_TOKEN

Jeder Job bekommt ungefragt ein Token, als `secrets.GITHUB_TOKEN`. Damit kann der Job die GitHub-API nutzen, und zwar nur für dieses Repository, und es läuft ab, wenn der Job endet.

Was das Token darf, hängt von Einstellungen ab, die du dir vielleicht nie angesehen hast. Ein neues persönliches Repository gibt ihm nur Lesezugriff auf die Inhalte und die Packages, aber ein Repository oder eine Organisation kann so eingestellt sein, dass es Schreibzugriff auf fast alles bekommt. Verlass dich auf keines von beiden. Gib im Workflow an, was es braucht:

```yaml title=".github/workflows/ci.yml" {8,9}
name: CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  # format and test, as before
```

Sobald du ein Recht aufführst, wird jedes Recht, das du nicht aufführst, auf `none` gesetzt. Ein Job, der mehr braucht, legt eigene `permissions:` fest, die dann für diesen Job die Liste des Workflows ersetzen. In Lektion 4 bekommt nur der eine Job, der ein Image veröffentlicht, `packages: write`, und kein anderer. Das ist das Prinzip der minimalen Rechte (**Least Privilege**): Wird ein Schritt jemals kompromittiert, öffnet das Token, das er stehlen kann, so wenige Türen wie möglich.

## Nicht vertrauenswürdige Eingaben und Script-Injection

Dieser Schritt sieht harmlos aus. Er gibt den Titel eines Pull Requests aus:

```yaml
      - run: echo "Checking ${{ github.event.pull_request.title }}"
```

GitHub ersetzt `${{ }}` durch seinen Wert, *bevor* bash das Skript sieht, und den Titel schreibt, wer auch immer den Pull Request geöffnet hat. Lautet der Titel `Fix typo $(whoami)`, bekommt bash Folgendes:

```bash
echo "Checking Fix typo $(whoami)"
```

Bash führt `whoami` aus. Angreifende würden nicht dabei stehen bleiben, einen Benutzernamen auszugeben: Sie würden dein Token oder deine Secrets an einen eigenen Server schicken. Übergib nicht vertrauenswürdige Werte stattdessen über eine Umgebungsvariable. Dann ändert sich das Skript nie, und bash behandelt den Wert als Text:

```yaml
      - env:
          TITLE: ${{ github.event.pull_request.title }}
        run: echo "Checking $TITLE"
```

Betrachte alles als nicht vertrauenswürdig, was Fremde schreiben können: Titel und Beschreibungen von Issues und Pull Requests, Kommentare, Branch-Namen, Commit-Nachrichten. actionlint erkennt die unsichere Fassung:

```text
.github/workflows/title.yml:13:33: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. ...
```

## pull_request und pull_request_target

| | `pull_request` | `pull_request_target` |
| --- | --- | --- |
| Workflow-Datei und Code stammen aus | Dem Merge-Commit des Pull Requests | Dem Standardbranch deines Repositorys |
| Secrets bei Pull Requests aus Forks | Keine | Ja |
| `GITHUB_TOKEN` bei Forks | Nur Lesen | Kann schreiben |

`pull_request_target` gibt es für Routineaufgaben wie das Versehen von Pull Requests aus Forks mit Labels, wofür ein Token mit Schreibrechten nötig ist. Gefährlich wird es in dem Moment, in dem es den Code des Pull Requests auscheckt und ausführt, und sei es nur, um Abhängigkeiten zu installieren. Dann läuft der fremde Code mit deinen Secrets und einem Token, das schreiben kann. Angriffe dieser Art heißen *pwn requests*. Seit Version 7 weigert sich `actions/checkout`, bei diesem Auslöser den Pull Request eines Forks auszuchecken, es sei denn, du setzt `allow-unsafe-pr-checkout: true`. Verwende `pull_request` für alles, was Code baut oder testet.

## Pinne die Actions, die du verwendest

`uses: actions/checkout@v7` folgt einem Tag, und ein Tag lässt sich verschieben. Übernimmt jemand das Repository einer Action, kann diese Person das Tag auf neuen Code zeigen lassen, und dein nächster Lauf führt diesen Code mit deinen Secrets aus. Ein Commit lässt sich nicht ändern, deshalb schließt du diese Tür, wenn du die Action auf seinen vollständigen SHA festlegst (pinnst):

```yaml
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

Git sagt dir, auf welchen Commit ein Tag zeigt:

```console
$ git ls-remote https://github.com/actions/checkout refs/tags/v7.0.1
3d3c42e5aac5ba805825da76410c181273ba90b1	refs/tags/v7.0.1
```

Der Kommentar hält die Version für Menschen lesbar, und [Dependabot](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/keeping-your-actions-up-to-date-with-dependabot) kann Updates für gepinnte Actions vorschlagen. Dieser Kurs schreibt Tags, damit die Beispiele kurz bleiben. Pinne in deinen eigenen Repositorys jede Action, besonders die von kleineren Herausgebern.

> [!NOTE]
> GitHub bietet außerdem [Lockfiles für Workflow-Abhängigkeiten](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles) an. Sie halten den genauen Commit jeder Action fest, die deine Workflows verwenden, einschließlich der Actions, die diese Actions ihrerseits verwenden.

## Probier es selbst

1. Füge deinem CI-Workflow `permissions: contents: read` hinzu und pushe. Bestehen die Jobs noch? Warum?
2. Lege die Variable `APP_URL` mit dem Wert `https://example.com` an. Übergib sie in einem Workflow, den du mit `workflow_dispatch` startest, über `env:` an einen Schritt und führe `curl --fail --silent --show-error "$APP_URL"` aus.
3. Bau den unsicheren `echo`-Schritt in einen Workflow ein und führe actionlint aus. Behebe das Problem mit `env:` und führe actionlint erneut aus.

Als Nächstes: [ein Image veröffentlichen](04-publishing-an-image.md).
