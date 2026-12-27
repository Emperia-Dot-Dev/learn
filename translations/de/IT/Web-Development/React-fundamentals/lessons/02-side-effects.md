---
translationOf: 85b5766a2b3d
title: Seiteneffekte und useEffect
description: Synchronisiere Komponenten mit Timern, Browser-APIs und Daten aus dem Netz – mit useEffect, Abhängigkeits-Arrays und Cleanup-Funktionen.
duration: 40 Minuten
---

## 1. Begriffe

Ein **Seiteneffekt** ist alles, was eine Komponente tut, außer ihre Oberfläche zurückzugeben – etwa eine API aufrufen, einen Timer starten, auf Ereignisse des Fensters hören oder `document.title` ändern.

**Render und Re-Render:**
- **Render:** React ruft deine Komponentenfunktion auf, um herauszufinden, was auf dem Bildschirm erscheinen soll.
- **Re-Render:** React ruft *dieselbe* Funktion erneut auf, nachdem sich State oder Props geändert haben.
- React behält deine State-Werte über Re-Renders hinweg (`useState(0)` verwendet `0` nur beim allerersten Render).
- Jeder Code, der direkt im Funktionskörper der Komponente steht, läuft bei jedem Re-Render erneut.

## 2. Warum Effekte nicht im Funktionskörper stehen können

Browserfunktionen wie `setInterval` erzeugen bei jedem Aufruf einen ganz neuen Timer. Ob schon ein früherer Timer läuft, prüfen sie nicht.

```jsx
import { useState } from "react";

function TalkTimer() {
  const [elapsed, setElapsed] = useState(0);

  // BAD: starts a new timer on every re-render
  setInterval(() => setElapsed((prev) => prev + 1), 1000);

  return <p>Talk time: {elapsed}s</p>;
}
```

Sieh dir Schritt für Schritt an, was passiert:
1. Render 1 ruft `setInterval` auf und startet Timer A.
2. Timer A tickt und ruft `setElapsed` auf, was den State ändert.
3. Die Änderung am State löst Render 2 aus, der Timer B startet, während Timer A noch läuft.
4. Jetzt ticken zwei Timer, die zwei weitere starten, und ihre Zahl verdoppelt sich unaufhaltsam.

| Zeit | Laufende Timer | Neu gestartete Timer | Timer danach insgesamt |
|------|----------------|--------------------|--------------------|
| 0 s   | 0              | 1                  | 1                  |
| 1 s   | 1              | 1                  | 2                  |
| 2 s   | 2              | 2                  | 4                  |
| 3 s   | 4              | 4                  | 8                  |

## 3. Die Syntax von `useEffect`

`useEffect` führt Seiteneffekte aus, *nachdem* React den Bildschirm aktualisiert hat, lässt dich entscheiden, *wann* sie erneut laufen, und gibt dir einen Ort, an dem du danach *aufräumst*:

```jsx
useEffect(
  () => {
    // 1. EFFECT: code to run after render

    return () => {
      // 3. CLEANUP: undo whatever the effect started
    };
  },
  [] // 2. DEPENDENCIES: values that trigger a re-run
);
```

## 4. Das Abhängigkeits-Array

```jsx
useEffect(() => { /* ... */ });         // after EVERY render
useEffect(() => { /* ... */ }, []);     // once, when the component mounts
useEffect(() => { /* ... */ }, [a, b]); // on mount, and whenever a or b changes
```

- Der State entscheidet, wann die **Komponente** neu gerendert wird.
- Das Abhängigkeits-Array entscheidet, wann der **Effekt** erneut läuft.
- Trage jeden reaktiven Wert (State oder Prop), den dein Effekt liest, in das Array ein.

### Beispiel: neu laden, wenn sich eine Route oder Prop ändert

```jsx
useEffect(() => {
  fetch(`/api/tracks/${trackId}`)
    .then((res) => res.json())
    .then((data) => setTrack(data));
}, [trackId]);
```

### Beispiel: den Titel des Browser-Tabs synchronisieren

Angenommen, der Browser-Tab soll den Namen der Veranstaltung zeigen, die gerade bearbeitet wird:

```jsx
useEffect(() => {
  document.title = eventTitle || "Event Dashboard";
}, [eventTitle]);
```

- **Erster Render:** `eventTitle` ist `""`, also zeigt der Tab `"Event Dashboard"`.
- **Beim Tippen:** Jede Änderung an `eventTitle` führt den Effekt erneut aus und aktualisiert den Titel des Tabs.
- **Mit `[]` stattdessen:** Der Effekt liefe nur einmal, und der Titel des Tabs bliebe bei `"Event Dashboard"` hängen.

### Beispiel: Daten beim Mounten laden

```jsx
import { useState, useEffect } from "react";

function Committee() {
  const [members, setMembers] = useState([]);

  useEffect(() => {
    async function loadMembers() {
      const res = await fetch("/api/committee");
      const data = await res.json();
      setMembers(data);
    }
    loadMembers();
  }, []);

  return (
    <ul>
      {members.map((member) => (
        <li key={member.id}>{member.name}</li>
      ))}
    </ul>
  );
}
```

- **`[]` ist leer**, weil die Anfrage von keiner Prop und keinem State-Wert abhängt.
- **Definiere die `async`-Funktion im Effekt.** Schreibe nicht `useEffect(async () => ...)`, denn eine `async`-Funktion gibt ein Promise zurück, React erwartet aber entweder `undefined` oder eine Cleanup-Funktion.
- **Beginne mit `useState([])`**, damit `.map()` gefahrlos eine leere Liste rendert, bevor die Daten ankommen.

**Was nacheinander passiert:**
1. Render 1 zeichnet ein leeres `<ul>`, weil `members` gleich `[]` ist.
2. Nachdem der Browser gezeichnet hat, läuft der Effekt und lädt `/api/committee`.
3. Sobald die Antwort da ist, aktualisiert `setMembers(data)` den State.
4. Render 2 zeigt die geladenen Mitglieder an.
5. Weil sich `[]` nie ändert, läuft der Effekt **nicht** noch einmal.

## 5. Die Cleanup-Funktion

Immer wenn ein Effekt etwas Andauerndes **startet** (einen Timer, ein Abonnement oder einen Event-Listener), gib eine Cleanup-Funktion zurück, die es wieder **stoppt**:

```jsx
import { useState, useEffect } from "react";

function TalkTimer() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timerId = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, []);

  return <p>Talk time: {elapsed}s</p>;
}
```

React ruft die Cleanup-Funktion zu zwei Zeitpunkten auf:
- Kurz bevor es den Effekt erneut ausführt.
- Wenn die Komponente unmountet wird, also vom Bildschirm verschwindet.

> [!WARNING]
> Im Entwicklungsmodus mountet `<StrictMode>` von React Komponenten absichtlich einmal, unmountet sie und mountet sie erneut, um fehlendes Aufräumen aufzudecken. Vergisst du `clearInterval(timerId)`, tickt der Timer sofort doppelt so schnell.

## 6. Timer-Varianten im Vergleich

| Variante | Verhalten |
|-------|----------|
| `[]` + Cleanup | Ein Timer, der nur einmal erzeugt wird. Die sauberste Lösung. |
| `[elapsed]` + Cleanup | Immer nur ein Timer, der aber jede Sekunde abgebaut und neu erzeugt wird. Funktioniert, ist aber unnötig. |
| `[elapsed]`, ohne Cleanup | Die Timer stapeln sich rasant (4 nach 2 s, 8 nach 3 s). |

Die Updater-Funktion in `setElapsed((prev) => prev + 1)` liest automatisch den neuesten Wert, deshalb muss `elapsed` nicht ins Abhängigkeits-Array.

## 7. Brauche ich einen Effekt?

> [!TIP]
> Frag dich: *„Synchronisiere ich mit etwas außerhalb von React?“* Wenn ja, verwende `useEffect`. Wenn nein, brauchst du wahrscheinlich keinen.

```jsx
// Derived from state: compute right during render
const totalCost = ticketPrice * ticketCount;

// User interaction: handle in an event handler
<input value={badgeName} onChange={(e) => setBadgeName(e.target.value)} />
```

| Auslöser | Wo es hingehört | Beispiel |
|---------|------------------|---------|
| Jemand hat etwas getan | **Event-Handler** | Auf „Anmelden“ klicken; ein Formular absenden |
| Die Komponente wurde gemountet, oder Daten haben sich geändert | **`useEffect`** | `/api/committee` beim Laden abrufen; `document.title` aktualisieren, wenn sich `eventTitle` ändert |

- **Soll der State einer Komponente zurückgesetzt werden, wenn sich ein Eintrag ändert?** Gib ihr einen neuen `key`.
- **Sollen zwei Komponenten einen State teilen?** Hebe ihn in ihre gemeinsame Elternkomponente an.

## 8. Kurz zusammengefasst

1. Ein Seiteneffekt ist jede Arbeit einer Komponente, die über das Zurückgeben von JSX hinausgeht.
2. Pack Seiteneffekte in `useEffect`, damit sie nicht unerwartet bei jedem Render laufen.
3. Das Abhängigkeits-Array legt fest, **wann** der Effekt läuft, und die Cleanup-Funktion macht ihn wieder **rückgängig**.
4. Startet ein Effekt einen Timer oder Listener, gib eine Cleanup-Funktion zurück, die ihn stoppt.
5. Verwende `useEffect` nicht für Werte, die du beim Rendern berechnen kannst, und nicht für Aktionen, die durch Klicks ausgelöst werden.

## Probier es selbst

Füge `TalkTimer` einen Button **Pause / Resume** hinzu, der einen booleschen State `isRunning` nutzt:

1. Trage `isRunning` in das Abhängigkeits-Array von `useEffect` ein.
2. Starte `setInterval` nur, wenn `isRunning` gleich `true` ist, und prüfe, ob die Cleanup-Funktion das Intervall beendet, wenn der Timer pausiert.
