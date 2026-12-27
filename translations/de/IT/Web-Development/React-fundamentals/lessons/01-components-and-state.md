---
translationOf: c31b59448c4a
title: Komponenten, JSX und State
description: Schreibe wiederverwendbare Komponenten mit JSX, rendere dynamische Listen, verwalte lokalen State und hebe gemeinsamen State an.
duration: 30 Minuten
---

## Was ist JSX?

Mit JSX schreibst du HTML-ähnliches Markup direkt in JavaScript-Dateien. Im Hintergrund werden Tags wie `<button>` oder `<h2>` in gewöhnliche JavaScript-Funktionsaufrufe übersetzt, die React sagen, was auf dem Bildschirm erscheinen soll.

Mit JSX beschreibst du deine Oberfläche, fügst JavaScript-Werte in geschweiften Klammern (`{}`) ein und baust aus kleinen Komponenten größere Seiten.

## Einfache Komponenten bauen

Eine React-Komponente ist eine JavaScript-Funktion, deren Name mit einem Großbuchstaben beginnt und die JSX zurückgibt.

### 1. Eine eigenständige Komponente

`JoinButton` ist die einfachste Art von Komponente, nämlich eine Funktion, die einen Button zurückgibt:

```jsx
function JoinButton() {
  return <button type="button">Join Event</button>;
}
```

### 2. Komponenten verschachteln

Du kannst Komponenten genau wie gewöhnliche HTML-Tags in andere Komponenten einsetzen:

```jsx
function EventHeader() {
  return (
    <header>
      <h1>React Meetup</h1>
      <JoinButton/>
    </header>
  );
}
```

### 3. Ein einziges Wurzelelement zurückgeben

Jede Komponente muss genau ein Element auf oberster Ebene zurückgeben. Wenn du kein zusätzliches `<div>` als Hülle im DOM haben willst, fasse Geschwisterelemente in einem **Fragment** (`<>...</>`) zusammen:

```jsx
function EventInfo() {
  return (
    <>
      <h2>Saturday Schedule</h2>
      <p>Doors open at 10:00 AM.</p>
    </>
  );
}
```

### 4. Dynamische Daten einbetten

Mit geschweiften Klammern (`{}`) fügst du JavaScript-Variablen in Text oder in Attribute von Elementen ein:

```jsx
function SpeakerCard({ speaker }) {
  return (
    <article>
      <h2>{speaker.name}</h2>
      <img src={speaker.photoUrl} alt={speaker.name} />
    </article>
  );
}
```

### 5. Bedingtes Rendern

Weil JSX JavaScript ist, kannst du mit dem ternären Operator (`? :`) oder dem logischen UND (`&&`) entscheiden, was angezeigt wird:

```jsx
function TicketArea({ isRegistered }) {
  return isRegistered ? <EventPass/> : <SignupForm/>;
}
```

### 6. Listen mit Keys rendern

Mit `.map()` machst du aus einem Array von Daten JSX-Elemente. Gib jedem Eintrag eine eindeutige Prop `key`, damit React Änderungen zuverlässig verfolgen kann:

```jsx
function TopicList({ topics }) {
  const items = topics.map((topic) => (
    <li key={topic.id}>{topic.name}</li>
  ));

  return <ul>{items}</ul>;
}
```

> [!TIP]
> Verwende für `key` eine stabile ID aus deinen Daten (etwa `topic.id`). Nimm nicht den Index im Array, wenn Einträge hinzukommen, wegfallen oder ihre Reihenfolge ändern können.

## State mit `useState` verwalten

Über Props gelangen Daten von der Elternkomponente *in* eine Komponente hinein. Der **State** ist ein Gedächtnis, das der Komponente selbst gehört und Re-Renders überdauert. Ein Aufruf von `useState(initialValue)` gibt zwei Dinge zurück: den aktuellen Wert und eine Setter-Funktion, mit der du ihn änderst.

```jsx
import { useState } from "react";

function ApplauseButton() {
  const [claps, setClaps] = useState(0);

  return (
    <button type="button" onClick={() => setClaps(claps + 1)}>
      Claps: {claps}
    </button>
  );
}
```

Wenn du `<ApplauseButton />` zweimal renderst, zählt jede der beiden Komponenten ihre `claps` für sich.

> [!WARNING]
> Ändere den State nie direkt (etwa mit `claps = claps + 1` oder `topics.push(newTopic)`). Rufe immer die Setter-Funktion (`setClaps`, `setTopics`) mit einem neuen Wert auf, damit React weiß, dass es neu rendern muss.

## State anheben

Wenn zwei Geschwisterkomponenten dieselben, sich ändernden Daten anzeigen sollen, verschiebe den State in ihre nächste gemeinsame Elternkomponente und gib den Wert und den Handler als Props nach unten weiter:

```jsx
import { useState } from "react";

function EventFeedback() {
  const [likes, setLikes] = useState(0);

  function handleLike() {
    setLikes(likes + 1);
  }

  return (
    <section>
      <LikeButton likes={likes} onLike={handleLike} />
      <LikeButton likes={likes} onLike={handleLike} />
    </section>
  );
}

function LikeButton({ likes, onLike }) {
  return (
    <button type="button" onClick={onLike}>
      Helpful ({likes})
    </button>
  );
}
```

Weil sich beide Buttons den State in `EventFeedback` teilen, aktualisiert ein Klick auf einen von ihnen beide.

## Kontrollierte Eingabefelder

In React sind Formularfelder normalerweise **kontrolliert**: Der State enthält den aktuellen Text, und `onChange` aktualisiert diesen State bei jedem Tastendruck.

```jsx
import { useState } from "react";

function BadgeInput() {
  const [badgeName, setBadgeName] = useState("");

  return (
    <>
      <input
        value={badgeName}
        onChange={(e) => setBadgeName(e.target.value)}
        placeholder="Type your badge name"
      />
      <p>Badge preview: {badgeName || "Guest"}</p>
    </>
  );
}
```

Weil React `badgeName` kontrolliert, kannst du das Feld direkt über den State prüfen, formatieren oder leeren.

## Kurz zusammengefasst

1. Komponenten sind Funktionen mit großem Anfangsbuchstaben, die ein einziges JSX-Wurzelelement (oder ein Fragment) zurückgeben.
2. Verwende `{}` für JavaScript-Ausdrücke und für Listen `.map()` mit einem eindeutigen `key`.
3. Verwende `useState` für Werte, die sich mit der Zeit ändern, und ändere sie nur über die Setter-Funktion.
4. Hebe den State in eine gemeinsame Elternkomponente an, wenn mehrere Komponenten synchron bleiben müssen.
5. Verbinde Formularfelder über `value` und `onChange` mit dem State, damit React die einzige Quelle der Wahrheit bleibt.

## Probier es selbst

Erweitere das Beispiel `EventFeedback` von oben:

1. Füge in `EventFeedback` einen Button **Reset** hinzu, der `likes` wieder auf `0` setzt.
2. Füge ein kontrolliertes `<input type="number">` hinzu, mit dem man eine Schrittweite wählt (etwa `1`, `2` oder `5`), und addiere bei jedem Klick `Number(step)` zu `likes`.
