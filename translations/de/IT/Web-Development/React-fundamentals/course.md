---
translationOf: bc6e1c295a84
title: React-Grundlagen
description: Baue interaktive Benutzeroberflächen mit Komponenten, State, Seiteneffekten, Tests, clientseitigem Routing und Daten aus einer API.
tags:
  - React
  - JavaScript
  - Frontend
  - Web
duration: 4 Stunden
prerequisites:
  - Grundlagen in HTML und CSS
  - "Modernes JavaScript (ES6+): Pfeilfunktionen, Destrukturierung, Array-Methoden, Module und Promises"
  - Node.js und npm, lokal installiert
objectives:
  - Wiederverwendbare UI-Komponenten mit JSX, Props, Listen und kontrollierten Eingabefeldern bauen
  - Den State von Komponenten verwalten und ihn durch Anheben sauber mit anderen Komponenten teilen
  - Komponenten mit useEffect und Cleanup-Funktionen mit Systemen außerhalb von React synchronisieren
  - UI-Tests aus Sicht der Nutzenden mit Vitest, React Testing Library und Mocks schreiben
  - Mit React Router Navigation über mehrere Seiten, verschachtelte Layouts und dynamische Routen einbauen
  - Daten aus dem Netz mit Lade- und Fehlerzuständen, Custom Hooks und parallelen Anfragen laden
---

Eine komplexe Oberfläche mit sich ändernden Daten synchron zu halten, ist genau der Punkt, an dem reine DOM-Manipulation an ihre Grenzen stößt. Ein Klick erhöht einen Zähler, schaltet einen Button um, filtert eine Liste und blendet eine Fehlermeldung aus – und vergisst du auch nur eine dieser Änderungen, zeigt der Bildschirm einen veralteten Stand.

React löst das, indem es die Oberfläche zu einer Funktion deiner Daten macht. Du zerlegst den Bildschirm in kleine Komponenten, beschreibst für jede, wie sie bei einem bestimmten State aussehen soll, und React aktualisiert das DOM, sobald sich dieser State ändert.

## So funktioniert dieser Kurs

Lies die Lektionen beim ersten Mal der Reihe nach. Jede konzentriert sich auf eine zentrale Idee, hält die Codebeispiele kurz und endet mit einer kleinen Übung, die du in deinem eigenen Editor ausprobieren kannst.

| Teil | Das machst du |
|------|----------|
| Komponenten, JSX und State | Komponenten bauen, Listen rendern, State mit `useState` verwalten und kontrollierte Eingabefelder anbinden |
| Seiteneffekte und `useEffect` | Code außerhalb des Renderzyklus ausführen, Abhängigkeits-Arrays steuern und Timer oder Abonnements aufräumen |
| React-Komponenten testen | Komponenten in einer Testumgebung rendern und prüfen, was Nutzende sehen und anklicken |
| Callbacks und Komponenten mocken | Tests mit Funktionsattrappen (`vi.fn`) und schlanken Platzhaltern für Kindkomponenten (`vi.mock`) voneinander isolieren |
| Clientseitiges Routing mit React Router | URLs auf Ansichten abbilden, verschachtelte Layouts bauen, Parameter auswerten und Komponenten mit Routen testen |
| Daten laden in React | Daten aus einer API sicher laden, mit Lade- und Fehlerzuständen, wiederverwendbaren Custom Hooks und parallelen Anfragen |

## Das große Ganze

Jeder React-Bildschirm folgt demselben vorhersehbaren Kreislauf. React ruft deine Komponentenfunktionen mit ihren aktuellen Props und ihrem State auf, macht aus dem zurückgegebenen JSX Änderungen am DOM und wartet. Wenn jemand mit der Seite interagiert oder ein Effekt neue Daten bekommt, aktualisierst du den State, und React durchläuft den Kreislauf von vorn.

```mermaid
flowchart LR
  A[State und Props] --> B[Komponentenfunktion]
  B --> C[Oberfläche auf dem Bildschirm]
  C --> D[Aktion der Nutzenden oder Effekt]
  D -->|setState| A
```

> [!TIP]
> Prüfe vor dem Start, ob Node.js bereit ist: Führe `node -v` in deinem Terminal aus. Um lokal mitzumachen, lege mit Vite ein neues Projekt an:
>
> ```bash
> npm create vite@latest react-practice -- --template react
> cd react-practice
> npm install
> npm run dev
> ```
