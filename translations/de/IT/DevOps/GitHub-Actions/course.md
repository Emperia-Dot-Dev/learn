---
translationOf: 9587e9992f0f
title: CI/CD mit GitHub Actions
description: Teste jede Änderung automatisch und veröffentliche ein Docker-Image deiner Anwendung, wenn die Tests bestanden sind.
duration: 4 Stunden
tags:
  - GitHub Actions
  - CI/CD
  - DevOps
objectives:
  - Erklären, was Continuous Integration und Continuous Delivery sind, und einen Workflow von Grund auf schreiben
  - Jeden Push und jeden Pull Request auf mehreren Node.js-Versionen testen, mit zwischengespeicherten Abhängigkeiten
  - Secrets schützen, die Rechte des GITHUB_TOKEN einschränken und Script-Injection erkennen
  - Ein Docker-Image in der GitHub Container Registry veröffentlichen und es nach einer Freigabe deployen
prerequisites:
  - Grundkenntnisse in Git (Commit, Branch, Push) und ein GitHub-Konto
  - Node.js 24 oder neuer auf deinem Rechner, um das Beispielprojekt auszuführen
  - Der Kurs Docker-Grundlagen oder vergleichbare Erfahrung, für die letzten beiden Lektionen
---

# CI/CD mit GitHub Actions

Die meisten Teams haben schon einmal eine Änderung gemergt, die den Hauptbranch kaputt gemacht hat. Absicht war es nie: Jemand hat vergessen, die Tests auszuführen, oder sie mit einer anderen Version der Sprache ausgeführt, als der Server verwendet.

Mit GitHub Actions kann niemand mehr etwas vergessen. Du beschreibst die Prüfungen einmal, in einer Datei neben deinem Code, und GitHub führt sie bei jedem Push und jedem Pull Request auf einem sauberen Rechner aus. Sind sie bestanden, kann dieselbe Datei deine Anwendung verpacken und ausliefern.

## So funktioniert dieser Kurs

Du baust Stück für Stück einen einzigen Workflow, und zwar für den kleinen Node.js-Server aus [Docker-Grundlagen](../Docker/course.md). Am Ende prüft er die Formatierung, führt die Tests auf zwei Node.js-Versionen aus, veröffentlicht ein Docker-Image und deployt ein Release, sobald jemand es freigibt.

Um mitzumachen, erstellst du auf GitHub ein neues **öffentliches** Repository. Standard-Runner sind für öffentliche Repositorys kostenlos, und jede Funktion, die hier vorkommt, steht ihnen im kostenlosen Tarif zur Verfügung.

| Teil | Das machst du |
| --- | --- |
| [Was CI/CD ist](modules/01-what-is-ci-cd.md) | Deinen ersten Workflow schreiben und seine Logs lesen |
| [Jede Änderung testen](modules/02-testing-every-change.md) | Die Tests bei jedem Push und Pull Request auf mehreren Node.js-Versionen ausführen |
| [Secrets und Sicherheit](modules/03-secrets-and-security.md) | Secrets verwenden, das Token einschränken und nicht vertrauenswürdigen Text aus deinen Skripten heraushalten |
| [Ein Image veröffentlichen](modules/04-publishing-an-image.md) | Ein Docker-Image in der GitHub Container Registry veröffentlichen, wenn die Tests bestanden sind |
| [Ein Release deployen](modules/05-deploying-a-release.md) | Testberichte aufbewahren, überlappende Läufe vermeiden und erst nach einer Freigabe deployen |

## Das große Ganze

In deinem Repository passiert etwas: ein Push, ein Pull Request, ein Klick auf einen Button. Das ist ein **Ereignis**. GitHub sucht in `.github/workflows/` nach **Workflows**, die auf dieses Ereignis warten, und startet von jedem einen **Lauf**. Ein Workflow besteht aus **Jobs**, und jeder Job führt seine **Schritte** nacheinander auf seinem eigenen **Runner** aus, einer virtuellen Maschine, die nur für diesen Job existiert.

Das ist der Workflow, den du am Ende des Kurses hast. Jeder Kasten ist ein Job:

```mermaid
flowchart LR
    Event["Push oder Pull Request"] --> Format["format"]
    Format --> Test24["test (24)"]
    Format --> Test26["test (26)"]
    Test24 --> Image["image: nach ghcr.io veröffentlichen"]
    Test26 --> Image
    Image --> Approval{"Freigegeben?"}
    Approval -- ja --> Deploy["deploy"]
```

Jeder Pull Request durchläuft `format` und beide `test`-Jobs, und das Ergebnis erscheint an ihm als grünes Häkchen oder rotes Kreuz. Nur Pushes auf `main` und Versions-Tags gehen weiter und veröffentlichen ein Image, und nur Versions-Tags werden deployt, nachdem eine Person sie freigegeben hat.

> [!TIP]
> Workflows sind in YAML geschrieben, wo eine falsche Einrückung die Bedeutung ändert. Die erste Lektion zeigt, wie du eine Datei auf deinem eigenen Rechner prüfst, bevor du sie pushst.
