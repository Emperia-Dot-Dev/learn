---
translationOf: 9339372e6d8a
title: Daten laden in React
description: Lade Daten aus einer API mit useEffect, behandle Lade- und Fehlerzustände, lagere Custom Hooks aus und vermeide Anfrage-Wasserfälle.
duration: 45 Minuten
---

## 1. Das große Ganze

Echte Apps laden ihre Daten von einem Server oder einer API, statt sich auf fest einprogrammierte Arrays zu verlassen. Wie du in Lektion 2 (Seiteneffekte und `useEffect`) gesehen hast, ist das Laden von Daten ein **Seiteneffekt**, weil es mit einem System außerhalb von React kommuniziert.

Die meisten einfachen Datenabrufe in React folgen demselben Muster aus drei Teilen:

1. **`useState`**, um die Daten, ein Lade-Flag und einen möglichen Fehler zu speichern.
2. **`useEffect`** mit `[]`, um die Anfrage einmal beim Mounten der Komponente auszuführen.
3. **Bedingte Rückgaben**, um einen Ladehinweis, eine Fehlermeldung oder die geladene Oberfläche anzuzeigen.

## 2. `fetch` in reinem JavaScript

Bevor du `fetch` mit React kombinierst, sieh dir an, wie es in reinem JavaScript funktioniert:

```javascript
async function showSpeakers() {
  try {
    const response = await fetch("/api/speakers");
    const speakers = await response.json();
    console.log(speakers);
  } catch (err) {
    console.error("Failed to load speakers:", err);
  }
}

showSpeakers();
```

`fetch` gibt ein **Promise** zurück, das mit einem `Response`-Objekt erfüllt wird. Ein Aufruf von `response.json()` wandelt den JSON-Body in JavaScript-Objekte oder -Arrays um.

## 3. Daten in einer React-Komponente laden

Setze die Anfrage in `useEffect` und speichere das umgewandelte Ergebnis im State:

```jsx
import { useEffect, useState } from "react";

export function SpeakerList() {
  const [speakers, setSpeakers] = useState([]);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        console.error(err);
      }
    }

    loadSpeakers();
  }, []);

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

Zwei Regeln solltest du dir merken:
- Ein Aufruf von `fetch` direkt im Funktionskörper der Komponente würde bei jedem Render eine neue Anfrage starten, und `setSpeakers` würde einen weiteren Render auslösen. Das ergibt eine Endlosschleife von Anfragen. `[]` führt die Anfrage nur einmal beim Mounten aus.
- Definiere die `async`-Funktion immer *innerhalb* von `useEffect` und nicht als Callback von `useEffect` selbst.

## 4. Fehler behandeln

Server fallen aus, Verbindungen brechen ab, und URLs antworten mit `404` oder `500`. Speichere Fehlermeldungen im State, damit die Nutzenden eine klare Rückmeldung bekommen statt einer leeren Liste:

```jsx
import { useEffect, useState } from "react";

export function SpeakerList() {
  const [speakers, setSpeakers] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadSpeakers();
  }, []);

  if (error) {
    return <p role="alert">Could not load speakers: {error}</p>;
  }

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

> [!WARNING]
> `fetch` lehnt sein Promise nur bei Netzwerkfehlern ab (etwa wenn die Verbindung weg ist). Bei HTTP-Antworten mit `404` und `500` wird es ganz normal erfüllt. Prüfe deshalb immer `if (!response.ok)` (das erfasst jeden Status außerhalb von `200–299`) und wirf selbst einen Fehler.

## 5. Einen Ladezustand hinzufügen

Solange die Anfrage läuft, zeigst du statt einer leeren Liste eine Lademeldung. Beginne mit `loading` auf `true` und setze es in `finally` auf `false`, damit das Laden bei Erfolg wie bei Fehlern endet:

```jsx
import { useEffect, useState } from "react";

export function SpeakerList() {
  const [speakers, setSpeakers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSpeakers();
  }, []);

  if (loading) return <p>Loading speakers...</p>;
  if (error) return <p role="alert">Could not load speakers: {error}</p>;

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

Prüfe zuerst `loading`, dann `error`, und rendere erst danach die geladene Oberfläche.

> [!TIP]
> Verlässt jemand die Seite, bevor eine langsame Anfrage fertig ist, kannst du sie sauber abbrechen: Erzeuge einen `AbortController`, übergib `{ signal: controller.signal }` an `fetch` und rufe `controller.abort()` in der Cleanup-Funktion deines `useEffect` auf.

## 6. Einen Custom Hook auslagern

Wenn du State und Effekt in einen **Custom Hook** verschiebst, bleiben Komponenten kurz, und mehrere Komponenten können dieselbe Logik zum Laden wiederverwenden:

- Ein Custom Hook ist eine gewöhnliche Funktion, die eingebaute Hooks von React aufruft (`useState`, `useEffect` usw.).
- Sein Name **muss mit `use` beginnen**, gefolgt von einem Großbuchstaben (etwa `useSpeakers`), damit React und ESLint die Regeln für Hooks (Rules of Hooks) anwenden können.

```jsx
import { useEffect, useState } from "react";

function useSpeakers() {
  const [speakers, setSpeakers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSpeakers();
  }, []);

  return { speakers, error, loading };
}

export function SpeakerList() {
  const { speakers, error, loading } = useSpeakers();

  if (loading) return <p>Loading speakers...</p>;
  if (error) return <p role="alert">Could not load speakers: {error}</p>;

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

## 7. Anfrage-Wasserfälle vermeiden

Angenommen, `EventPage` lädt zuerst die Details einer Veranstaltung und rendert seine Kindkomponente `<SessionList />` erst, wenn die Veranstaltung angekommen ist. Lädt `<SessionList />` dann in einem eigenen `useEffect` die Sessions, muss die zweite Anfrage warten, bis die erste fertig ist. Diese Kette nacheinander ausgeführter Anfragen heißt **Anfrage-Wasserfall** (Request Waterfall), und sie bremst die Seite aus.

```mermaid
flowchart TD
  subgraph Waterfall [Wasserfall - nacheinander und langsam]
    W1[EventPage rendert] --> W2[Veranstaltung laden] --> W3[Veranstaltung kommt an] --> W4[SessionList rendert] --> W5[Sessions laden] --> W6[Sessions kommen an]
  end

  subgraph Parallel [Angehoben - parallel und schneller]
    P1[EventPage rendert] --> P2[Veranstaltung laden]
    P1 --> P3[Sessions laden]
    P2 --> P4[EventPage und SessionList rendern]
    P3 --> P4
  end
```

*Das Diagramm in Worten:* Beim Wasserfall wartet `EventPage` auf die Details der Veranstaltung, bevor es `SessionList` mountet, das erst dann die Sessions lädt. Hebst du beide Anfragen in `EventPage` an, starten sie gleichzeitig, und `sessions` wird als Prop nach unten weitergegeben.

> [!TIP]
> Hebe voneinander unabhängige Anfragen in die gemeinsame Elternkomponente an, damit sie mit `Promise.all` parallel laufen, und gib die Ergebnisse dann als Props nach unten weiter.

```jsx
import { useEffect, useState } from "react";
import { SessionList } from "./SessionList";

export function EventPage({ eventId }) {
  const [eventData, setEventData] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadPage() {
      try {
        const [eventRes, sessionsRes] = await Promise.all([
          fetch(`/api/events/${eventId}`), fetch(`/api/events/${eventId}/sessions`),
        ]);

        if (!eventRes.ok || !sessionsRes.ok) {
          throw new Error("Could not load event data");
        }

        const [eventJson, sessionsJson] = await Promise.all([
          eventRes.json(),
          sessionsRes.json(),
        ]);

        if (active) {
          setEventData(eventJson);
          setSessions(sessionsJson);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      }
    }

    loadPage();
    return () => {
      active = false;
    };
  }, [eventId]);

  if (error) return <p role="alert">{error}</p>;
  if (!eventData) return <p>Loading event...</p>;

  return (
    <main>
      <h1>{eventData.title}</h1>
      <SessionList sessions={sessions} />
    </main>
  );
}
```

## 8. Bibliotheken zum Laden von Daten

Wenn deine App wächst, übernehmen Bibliotheken wie **TanStack Query** und **SWR** automatisch das Zwischenspeichern, wiederholte Versuche, das Zusammenfassen doppelter Anfragen und das Aktualisieren im Hintergrund. Wenn du zuerst reines `fetch` + `useEffect` lernst, verstehst du viel leichter, was diese Werkzeuge unter der Haube tun.

## 9. Spickzettel

| Was du brauchst | Muster |
|------|---------|
| Geladene Daten speichern | `useState([])` oder `useState(null)` |
| Eine Anfrage einmal beim Mounten senden | `useEffect(() => { ... }, [])` |
| HTTP-Fehler 4xx / 5xx abfangen | `if (!response.ok) throw new Error(...)` |
| Fehlermeldungen zum Anzeigen speichern | `catch (err) { setError(err.message); }` |
| Das Laden bei Erfolg oder Fehler beenden | `finally { setLoading(false); }` |
| Die richtige Ansicht rendern | `if (loading) ...`, dann `if (error) ...`, dann die Daten |
| Logik zum Laden wiederverwenden | Einen Custom Hook namens `useSomething` auslagern |
| Anfrage-Wasserfälle vermeiden | Unabhängige Anfragen in der Elternkomponente mit `Promise.all` parallel ausführen |

**Häufige Fehler:**
- `fetch` außerhalb von `useEffect` aufrufen oder `[]` weglassen, was eine Endlosschleife von Anfragen auslöst.
- Den Callback von `useEffect` selbst als `async` markieren, statt darin eine `async`-Funktion zu definieren.
- Die Prüfung `if (!response.ok)` weglassen, sodass eine HTTP-Antwort mit `404` oder `500` in einem verwirrenden Parse-Fehler beim Lesen des JSON endet oder gespeichert wird, als wären es Daten.
- Einen Custom Hook ohne das Präfix `use` benennen.

## Probier es selbst

Verallgemeinere `useSpeakers` zu einem wiederverwendbaren Custom Hook `useFetch(url)`:

1. Nimm `url` als Parameter entgegen und gib `{ data, error, loading }` zurück.
2. Trage `url` in das Abhängigkeits-Array von `useEffect` ein und setze `loading` auf `true` und `error` auf `null` zurück, sobald sich `url` ändert.
3. Rufe `useFetch("/api/speakers")` in `SpeakerList` auf und prüfe, ob Lade-, Fehler- und Erfolgszustand sauber funktionieren.

Wenn du fertig bist, prüfe mit dem [Abschlussquiz](../quizzes/final-quiz.md), was du gelernt hast.

Als Nächstes: [Zum Weiterlesen](../resources.md).
