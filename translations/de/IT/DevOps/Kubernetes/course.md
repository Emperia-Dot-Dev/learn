---
translationOf: ea6cb69b2491
title: Kubernetes-Grundlagen
description: Führe Container auf einem Cluster aus, der sie am Laufen hält, skaliert und ohne Ausfallzeit aktualisiert.
duration: 4 Stunden
tags:
  - Kubernetes
  - Container
  - DevOps
objectives:
  - Erklären, was ein Cluster für dich erledigt und wozu die Control Plane und die Nodes da sind
  - Eine Anwendung mit einem Deployment ausführen, sie skalieren, aktualisieren und zurückrollen
  - Pods mit Services untereinander und mit deinem Rechner verbinden
  - Eine Anwendung mit ConfigMaps, Secrets, Health Checks und Ressourcenlimits konfigurieren
prerequisites:
  - Der Kurs Docker-Grundlagen oder Erfahrung mit Containern
  - Docker Desktop oder, unter Linux, Docker Engine
  - Grundkenntnisse im Umgang mit einem Terminal
---

# Kubernetes-Grundlagen

Mit Docker ist es leicht, einen Container auf einem Rechner zu starten. Eine Anwendung im Ernstbetrieb braucht mehr: mehrere Kopien, damit ein Absturz nicht alles lahmlegt, Updates ohne Ausfallzeit und jemanden, der den Prozess neu startet, wenn er mitten in der Nacht abstürzt.

Kubernetes ist dieser Jemand. Du beschreibst das Ergebnis, das du willst, etwa „drei Kopien dieses Images, erreichbar unter dem Namen `web`“, und Kubernetes arbeitet ohne Pause daran, dass der Cluster dieser Beschreibung entspricht, egal ob er aus einem Rechner besteht oder aus Hunderten.

## So funktioniert dieser Kurs

Jede Lektion baut auf der vorherigen auf, lies sie also der Reihe nach. Ab der zweiten Lektion verwenden alle dieselbe kleine Webanwendung, und jeden Schritt tippst du in dein eigenes Terminal. Ein Cloud-Konto brauchst du nicht: In der ersten Lektion startest du einen Cluster auf deinem Rechner, in Docker. Wenn Images, Container und Ports neu für dich sind, mach zuerst den Kurs [Docker-Grundlagen](../Docker/course.md).

| Teil | Das machst du |
| --- | --- |
| [Warum Kubernetes](modules/01-why-kubernetes.md) | Einen lokalen Cluster starten und deinen ersten Pod ausführen |
| [Deployments](modules/02-deployments.md) | Mehrere Kopien am Laufen halten, skalieren, aktualisieren und zurückrollen |
| [Services und Netzwerk](modules/03-services-and-networking.md) | Pods einen festen Namen geben und sie von deinem Rechner aus erreichen |
| [Konfiguration und Secrets](modules/04-configuration-and-secrets.md) | Einstellungen und Passwörter an Container übergeben, ohne das Image neu zu bauen |
| [Health Checks, Ressourcen und Namespaces](modules/05-health-resources-and-namespaces.md) | Den Cluster Fehler erkennen lassen, seine Kapazität aufteilen und Anwendungen voneinander trennen |

Nach der zweiten Lektion folgt ein kurzes Quiz, und ein Abschlussquiz beendet den Kurs.

> [!NOTE]
> Die Beispiele wurden mit Kubernetes 1.37 auf kind 0.33 sowie mit kubectl 1.37 und 1.38 getestet. Spätere Versionen verhalten sich genauso, auch wenn manche Ausgaben etwas anders aussehen können.

## Das große Ganze

Ein Kubernetes-**Cluster** ist eine Gruppe von Rechnern, den **Nodes**, die von einer **Control Plane** gesteuert werden. Du meldest dich nie auf einem Node an, um einen Container zu starten. Stattdessen schickst du mit dem Befehl `kubectl` eine Beschreibung dessen, was du willst, an den **API-Server** der Control Plane, und der Cluster erledigt den Rest.

```mermaid
flowchart LR
    You["Du, mit kubectl"] --> API
    subgraph CP["Control Plane"]
        API["API-Server"] <--> Store[("etcd")]
        Scheduler --> API
        Controllers["Controller"] --> API
    end
    subgraph N1["Node"]
        K1["kubelet"] --> P1["Pods"]
    end
    subgraph N2["Node"]
        K2["kubelet"] --> P2["Pods"]
    end
    API <--> K1
    API <--> K2
```

Der API-Server speichert deine Beschreibung in **etcd**, einer kleinen Datenbank. Der **Scheduler** wählt für jeden neuen Pod einen Node aus. Auf diesem Node lässt das **kubelet** die Container starten und meldet zurück. **Controller** beobachten ständig den Cluster, und sobald das, was läuft, von dem abweicht, was du verlangt hast, gleichen sie den Unterschied aus.

Diese Schleife aus Vergleichen und Ausgleichen ist die Idee, auf der der ganze restliche Kurs aufbaut.
