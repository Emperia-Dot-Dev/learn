---
translationOf: a8c7d5462d5e
title: Abschlussquiz
description: Secrets, Rechte, Veröffentlichen und Deployments. Schließe zuerst die Lektionen ab.
---

## Nicht vertrauenswürdige Eingaben

Ein Schritt gibt den Titel eines Issues aus. Welche Fassung ist sicher, egal was im Titel steht?

- [ ] Den Ausdruck in doppelte Anführungszeichen setzen

  ```yaml
  - run: echo "${{ github.event.issue.title }}"
  ```

- [ ] Den Ausdruck in einfache Anführungszeichen setzen

  ```yaml
  - run: echo '${{ github.event.issue.title }}'
  ```

- [x] Den Titel über eine Umgebungsvariable übergeben

  ```yaml
  - env:
      TITLE: ${{ github.event.issue.title }}
    run: echo "$TITLE"
  ```

Explanation: GitHub schreibt den Wert von `${{ }}` in das Skript, bevor bash es liest, der Titel wird also Teil des Codes. Einfache Anführungszeichen wirken sicherer, aber ein Titel, der `'` enthält, schließt sie einfach, wie in `x'; whoami; echo '`. Nur mit der Umgebungsvariablen bleibt das Skript unverändert und der Titel bloße Daten.

## Die Rechte eines Jobs

Der Workflow setzt ganz oben `permissions: contents: read`. Einer seiner Jobs setzt `permissions: packages: write`. Was kann das Token dieses Jobs?

- [ ] Die Inhalte lesen und Packages schreiben
- [x] Packages schreiben, jedes andere Recht ist `none`
- [ ] Alles, weil ein Job die Einschränkungen seines Workflows aufheben kann

Explanation: Die `permissions:` eines Jobs ersetzen die Liste des Workflows, statt sie zu ergänzen, und jedes nicht aufgeführte Recht wird zu `none`. Deshalb führt der Image-Job in diesem Kurs `contents: read` noch einmal auf.

## Pull Requests aus Forks

Du willst die Tests jedes Pull Requests ausführen, auch die von Forks. Welchen Auslöser sollte der Workflow verwenden?

- [x] `pull_request`
- [ ] `pull_request_target`, mit `actions/checkout` auf den Pull Request gerichtet
- [ ] `push`, weil Forks in dein Repository pushen

Explanation: Bei einem Pull Request aus einem Fork führt `pull_request` dessen Code ohne deine Secrets und mit einem Token mit reinen Leserechten aus, und genau das sollte nicht vertrauenswürdiger Code bekommen. `pull_request_target` läuft mit deinen Secrets und einem Token, das schreiben kann. Führst du darunter den Code eines Forks aus, überlässt du beides einer fremden Person.

## Welche Ereignisse veröffentlichen

Ein Workflow wird durch `push` auf `main` und auf Tags `v*` sowie durch `pull_request` ausgelöst. Sein Image-Job hat `if: github.event_name == 'push'`. Welche dieser Fälle veröffentlichen ein Image?

- [x] Ein Push auf `main`
- [x] Das Pushen des Tags `v1.2.0`
- [ ] Das Öffnen eines Pull Requests, der auf `main` zielt
- [ ] Ein Push auf einen Branch namens `feature`

Explanation: Pushes auf `main` und Pushes von Versions-Tags haben beide den Ereignisnamen `push`, also läuft der Job. Ein Pull Request ist ein Ereignis `pull_request` und wird durch das `if:` übersprungen. Ein Push auf `feature` passt zu keinem der Auslöser, der Workflow startet also gar nicht erst.

## Den Bericht behalten

Ein Test schlägt fehl, und der Schritt, der den Testbericht hochlädt, soll trotzdem laufen. Welche Bedingung braucht dieser Schritt?

- [ ] Keine: Jeder Schritt eines Jobs läuft immer
- [ ] `if: ${{ success() }}`
- [x] `if: ${{ !cancelled() }}`

Explanation: Ohne Bedingung läuft ein Schritt nur, wenn jeder Schritt davor erfolgreich war, und genau das bedeutet auch `success()`. `!cancelled()` führt den Schritt auch nach einem Fehlschlag aus und lässt ihn nur weg, wenn der Lauf abgebrochen wurde.

## Freigaben

Der Deploy-Job verwendet `environment: production`, eine Umgebung, die eine Freigabe verlangt und ein Secret `DEPLOY_HOOK_URL` hat. Welche Aussagen stimmen?

- [x] Der Job wartet, bis eine berechtigte Person ihn freigibt
- [x] Der Job kann `DEPLOY_HOOK_URL` erst nach der Freigabe lesen
- [ ] Jeder Job des Workflows kann die Secrets der Umgebung lesen
- [ ] Ein Pull Request, der `environment: production` aus dem Job löscht, kann `DEPLOY_HOOK_URL` trotzdem lesen

Explanation: Die Regeln einer Umgebung müssen erfüllt sein, bevor ein Job, der sie verwendet, an einen Runner geschickt wird, und ihre Secrets bekommt nur dieser Job. Wer `environment:` löscht, entfernt damit zwar die Freigabe, aber auch jedes Secret der Umgebung.
