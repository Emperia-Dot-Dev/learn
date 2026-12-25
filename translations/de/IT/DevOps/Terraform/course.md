---
translationOf: aff5eb284798
title: Terraform-Grundlagen
description: Beschreibe deine Infrastruktur in Code, prüfe jede Änderung, bevor sie passiert, und baue sie jedes Mal genau gleich wieder auf.
duration: 4 Stunden
tags:
  - Terraform
  - Infrastructure as Code
  - DevOps
objectives:
  - Erklären, was Infrastructure as Code ist und warum man ein deklaratives Werkzeug gefahrlos erneut ausführen kann
  - Echte Ressourcen mit init, plan, apply und destroy erstellen, ändern und löschen
  - Einen Plan lesen und wissen, was die State-Datei ist und wie man sie schützt
  - Code mit Variablen und Modulen wiederverwenden und den State sicher mit einem Team teilen
prerequisites:
  - Grundkenntnisse im Umgang mit einem Terminal
  - Der Kurs Docker-Grundlagen oder vergleichbare Erfahrung
  - Docker Desktop oder, unter Linux, Docker Engine
---

# Terraform-Grundlagen

Die meiste Infrastruktur beginnt damit, dass sich jemand durch eine Webkonsole klickt. Das funktioniert, bis du denselben Aufbau ein zweites Mal brauchst oder jemand fragt, was sich letzten Dienstag geändert hat. Niemand weiß mehr, welche Häkchen gesetzt waren.

Mit Terraform **schreibst** du die Infrastruktur, die du willst, in einfachen Textdateien **auf**. Es zeigt dir, was es gleich ändern wird, nimmt die Änderung vor und merkt sich, was es erstellt hat. Die Dateien kommen wie jeder andere Code in Git, sodass sich jede Änderung prüfen, wiederholen und rückgängig machen lässt.

## So funktioniert dieser Kurs

Lies die Lektionen der Reihe nach. Jede baut auf der vorherigen auf und endet mit etwas zum Ausprobieren. Ein Cloud-Konto brauchst du nicht: Terraform erstellt echte Images und Container im Docker auf deinem Rechner. Was du lernst, lässt sich auf jede Cloud übertragen, denn dort ändern sich nur die Namen der Ressourcen. Wenn Container neu für dich sind, mach zuerst den Kurs [Docker-Grundlagen](../Docker/course.md).

| Teil | Das machst du |
| --- | --- |
| [Infrastructure as Code](modules/01-infrastructure-as-code.md) | Terraform installieren und deine ersten Ressourcen erstellen |
| [Ressourcen, Provider und State](modules/02-resources-providers-and-state.md) | Einen Plan lesen und verstehen, was Terraform sich merkt |
| [Variablen und Outputs](modules/03-variables-and-outputs.md) | Einer Konfiguration Eingaben geben und Passwörter aus ihr heraushalten |
| [Viele Kopien und Module](modules/04-many-copies-and-modules.md) | Code einmal verpacken und wiederverwenden |
| [Im Team arbeiten](modules/05-working-in-a-team.md) | Den State sicher teilen und jede Änderung automatisch prüfen |

## Das große Ganze

Du schreibst die **Konfiguration** in `.tf`-Dateien. Terraform vergleicht sie mit seinem **State**, der Aufzeichnung dessen, was es beim letzten Mal erstellt hat, und erarbeitet daraus einen Plan. **Provider** sind Plugins, die den Plan in Aufrufe einer echten API übersetzen: in diesem Kurs Docker, aber genauso gut AWS, Azure, Kubernetes oder GitHub.

```mermaid
flowchart LR
    Code[".tf-Dateien"] --> Terraform
    State[("State")] <--> Terraform
    Terraform --> Provider["Provider-Plugin"]
    Provider --> API["API: Docker, AWS, GitHub..."]
```

> [!TIP]
> Prüfe vor dem Start, ob Docker bereit ist. `docker version` sollte einen Abschnitt *Client* und einen Abschnitt *Server* ausgeben.
