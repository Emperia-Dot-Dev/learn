---
translationOf: e59281fa6826
title: Zum Weiterlesen
---

# Zum Weiterlesen

## Offizielle Dokumentation

- [Dokumentation zu GitHub Actions](https://docs.github.com/actions): die Referenz für alles in diesem Kurs.
- [Workflow-Syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax): jeder Schlüssel, den eine Workflow-Datei akzeptiert.
- [Ereignisse, die Workflows auslösen](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows): jedes Ereignis mit den Werten von `GITHUB_SHA` und `GITHUB_REF`, die es setzt.
- [Kontexte](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts): was du innerhalb von `${{ }}` lesen kannst, und wo.
- [Mit der Container Registry arbeiten](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry): Images auf `ghcr.io` veröffentlichen, herunterladen und teilen.
- [Umgebungen verwalten](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments): Freigaben, Wartezeiten und Regeln für Deployments.

## Sicherheit

- [Referenz zur sicheren Verwendung](https://docs.github.com/en/actions/reference/security/secure-use): GitHubs eigene Liste bewährter Vorgehensweisen für Workflows.
- [pull_request_target sicher verwenden](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target): wann der Auslöser sicher ist und wie es schiefgeht.
- [Pwn Requests verhindern](https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/) und [nicht vertrauenswürdige Eingaben](https://securitylab.github.com/resources/github-actions-untrusted-input/): zwei Artikel des GitHub Security Lab, die echte Angriffe erklären.
- [Lockfiles für Workflow-Abhängigkeiten](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles): jede Action pinnen, auch die, die deine Actions verwenden.

## Werkzeuge

- [actionlint](https://github.com/rhysd/actionlint): prüft Workflow-Dateien, Ausdrücke und eingebettete Skripte, bevor du pushst.
- [docker/build-push-action](https://github.com/docker/build-push-action) und [docker/metadata-action](https://github.com/docker/metadata-action): jede Option zum Bauen, Zwischenspeichern und Taggen von Images.
- [Starter-Workflows](https://github.com/actions/starter-workflows): die Vorlagen, die GitHub für viele Sprachen vorschlägt, ein guter Ausgangspunkt für einen neuen Workflow.
