---
translationOf: 2e9b4d030511
title: Ansible-Grundlagen
description: Beschreibe in einfachen Textdateien, wie deine Server eingerichtet sein sollen, und lass Ansible jeden Rechner über SSH in diesen Zustand bringen.
duration: 4 Stunden
tags:
  - Ansible
  - Konfigurationsmanagement
  - Automatisierung
  - DevOps
objectives:
  - Erklären, was Konfigurationsmanagement ist und warum Ansible auf einem Server nur SSH und Python braucht
  - Ad-hoc-Befehle ausführen und Playbooks schreiben, die du gefahrlos immer wieder ausführen kannst
  - Ein Playbook mit Variablen, Facts, Templates, Bedingungen und Schleifen an viele Rechner anpassen
  - Ein Projekt in Rollen gliedern, Collections verwenden und seine Secrets mit Ansible Vault verschlüsseln
prerequisites:
  - Grundkenntnisse im Umgang mit einem Terminal und mit SSH
  - Docker und Docker Compose, um die Übungsrechner zu betreiben
---

# Ansible-Grundlagen

Einen Server von Hand einzurichten, ist eine Liste kleiner Schritte: ein Paket installieren, eine Datei bearbeiten, einen Benutzer anlegen, einen Dienst starten. Zehn Server genau gleich einzurichten und das ein Jahr später noch einmal zu tun, wenn sich niemand mehr an die Schritte erinnert, ist der Punkt, an dem es schiefgeht.

Ansible ersetzt diese Schritte durch Dateien, die das gewünschte Ergebnis beschreiben. Es verbindet sich über SSH mit jedem Rechner, vergleicht, was dort ist, mit dem, was du beschrieben hast, und ändert nur, was abweicht. Die Dateien kommen in Git, neben deinen Code, und sie bleiben zutreffend, weil genau sie es sind, die die Server einrichten.

## So funktioniert dieser Kurs

Lies die Lektionen beim ersten Mal der Reihe nach. Du verwaltest drei kleine Übungsrechner, die in Docker auf deinem eigenen Computer laufen, du kannst also folgenlos etwas kaputt machen. Wenn Docker neu für dich ist, mach zuerst den Kurs [Docker-Grundlagen](../Docker/course.md).

| Teil | Das machst du |
| --- | --- |
| [Einführung](modules/01-introduction.md) | Die Übungsrechner starten und deine ersten Befehle auf allen gleichzeitig ausführen |
| [Playbooks](modules/02-playbooks.md) | Einen Webserver mit einem Playbook einrichten, das beliebig oft laufen kann |
| [Variablen und Templates](modules/03-variables-and-templates.md) | Ein Playbook für viele Rechner passend machen |
| [Rollen und Collections](modules/04-roles-and-collections.md) | Ein Projekt in wiederverwendbare Teile aufteilen und Module installieren, die andere geschrieben haben |
| [Secrets und Projektaufbau](modules/05-secrets-and-layout.md) | Passwörter mit Ansible Vault verschlüsseln und ein echtes Projekt ordnen |

Die Übungsrechner sind in einer einzigen Datei beschrieben, [compose.yaml](compose.yaml). Die erste Lektion zeigt, wie du sie startest.

## Das große Ganze

Du arbeitest auf dem **Control Node**, dem Rechner, auf dem Ansible installiert ist. Er liest zwei Arten von Dateien: ein **Inventory**, das die zu verwaltenden Rechner aufführt, und **Playbooks**, die sagen, wie diese Rechner aussehen sollen. Dann verbindet er sich über SSH mit jedem **verwalteten Node** und erledigt dort die Arbeit.

```mermaid
flowchart LR
    subgraph control["Control Node"]
        inventory["Inventory: welche Rechner"]
        playbook["Playbooks: wie sie aussehen sollen"]
    end
    control -- SSH --> web1
    control -- SSH --> web2
    control -- SSH --> db1
```

Auf den verwalteten Nodes muss vorab nichts installiert werden, außer einem SSH-Server und Python, die die meisten Linux-Server ohnehin haben.

> [!NOTE]
> Jeder Befehl in diesem Kurs wurde mit ansible-core 2.22 getestet. Mit einer anderen Version kann die Ausgabe etwas anders aussehen.
