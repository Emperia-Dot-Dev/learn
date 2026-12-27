---
translationOf: 10ce397035be
title: React-Komponenten testen
description: Schreibe zuverlässige UI-Tests mit Vitest, React Testing Library, Abfragen nach Rolle und Name und user-event.
duration: 35 Minuten
---

## 1. Warum die Oberfläche testen?

Tests, die nur Hilfslogik prüfen, können grün bleiben, während der Bildschirm kaputt ist: Es erscheint die falsche Beschriftung, oder ein Klick auf einen Button bewirkt nichts. UI-Tests prüfen, was Nutzende wirklich **sehen** und **tun** können, und fangen Regressionen ab, bevor sie ausgeliefert werden.

## 2. Die Testwerkzeuge

| Werkzeug | Aufgabe |
|------|------|
| **Vitest** | Der Test-Runner. Er findet Testdateien, führt sie aus und meldet, ob sie bestehen oder fehlschlagen. Er liest dieselbe `vite.config.js` wie deine App. |
| **React Testing Library (RTL)** | Rendert Komponenten in Tests und bietet Abfragen, die Elemente so finden, wie Nutzende es tun. |
| **jsdom** | Ein DOM im Arbeitsspeicher. Auf dem Bildschirm öffnet sich nichts, deshalb laufen die Tests schnell. |
| **jest-dom** | Zusätzliche DOM-Matcher wie `toBeInTheDocument()` und `toHaveValue()`. |
| **user-event** | Simuliert realistisches Tippen, Klicken und Tastatureingaben. |

## 3. Die Werkzeuge einrichten

Ein neues Vite-Projekt enthält keines dieser Werkzeuge. Installiere sie im Projekt `react-practice` aus der Einführung des Kurses:

```bash
npm install --save-dev vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

Ergänze dann in `vite.config.js` einen Abschnitt `test`:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.js",
  },
});
```

- **`environment: "jsdom"`** gibt den Tests ein DOM, in das sie rendern können.
- **`globals: true`** sorgt dafür, dass React Testing Library das `afterEach` von Vitest findet und entfernen kann, was jeder Test gerendert hat. Ohne diese Einstellung sind die Elemente eines Tests im nächsten noch vorhanden, und eine Abfrage wie `getByRole("button")` findet mehrere.
- **`setupFiles`** führt vor den Tests eine Datei aus.

Lege `src/setupTests.js` mit einer einzigen Zeile an. Sie fügt die Matcher von jest-dom hinzu, etwa `toBeInTheDocument()`:

```js
import "@testing-library/jest-dom/vitest";
```

Füge zum Schluss `"test": "vitest"` zu den `scripts` in `package.json` hinzu. Jetzt führt `npm test` jede Datei aus, deren Name auf `.test.jsx` endet, und wiederholt das bei jedem Speichern. Mit `q` beendest du es.

## 4. Aufbau eines Tests: rendern, finden, prüfen

Nimm eine kleine Komponente, die zwischen dem Bearbeiten und dem Anzeigen eines Spitznamens umschaltet:

```jsx
import { useState } from "react";

function Nickname() {
  const [nickname, setNickname] = useState("");
  const [isEditing, setIsEditing] = useState(true);

  return isEditing ? (
    <>
      <input value={nickname} onChange={(e) => setNickname(e.target.value)} />
      <button onClick={() => setIsEditing(false)}>Save</button>
    </>
  ) : (
    <>
      <p>{nickname}</p>
      <button onClick={() => setIsEditing(true)}>Edit</button>
    </>
  );
}

export default Nickname;
```

Das ist ihr UI-Test:

```jsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Nickname from "./Nickname";

describe("Nickname", () => {
  it("shows the saved nickname, then the input again on Edit", async () => {
    const user = userEvent.setup();
    render(<Nickname />);

    await user.type(screen.getByRole("textbox"), "Ali");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Ali")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("textbox")).toHaveValue("Ali");
  });
});
```

- **`describe` / `it`:** fassen zusammengehörige Tests zu Gruppen zusammen und geben jedem Szenario einen Namen.
- **`render`:** mountet die Komponente in `jsdom`.
- **`screen`:** stellt Abfragen bereit, mit denen du gerenderte Elemente findest.
- **`expect`:** hält fest, was zutreffen muss.
- **`async` / `await`:** Interaktionen geben Promises zurück, also warte sie immer mit `await` ab.
- **Neuer Render pro Test:** Mit `globals: true` räumt RTL das DOM nach jedem Test auf, und jeder Test rendert seine eigene, frische Instanz.

## 5. Abfragen: Elemente finden

| Abfrage | Verhalten | Verwendung |
|-------|----------|------------|
| `getBy...` | Gibt ein Element zurück; **wirft einen Fehler, wenn es fehlt** | Elemente, die schon da sein sollten |
| `queryBy...` | Gibt `null` zurück, wenn es fehlt | Prüfen, dass ein Element **fehlt** |
| `findBy...` | Gibt ein Promise zurück und wartet, bis das Element erscheint | Asynchrone Oberflächen, etwa Daten, die nach einem Abruf ankommen |

> [!TIP]
> Nimm am besten `ByRole`-Abfragen mit einem zugänglichen Namen, zum Beispiel `getByRole("button", { name: "Save" })`. Sie bilden ab, wie sich sehende Menschen und Screenreader durch deine App bewegen, und decken so ganz nebenbei Probleme mit der Barrierefreiheit auf. Greif zu `getByTestId` erst als letztes Mittel.

**Wo ein Test fehlschlägt:** Benennt jemand den Button von `"Save"` in `"Submit"` um, während der Test noch `getByRole("button", { name: "Save" })` abfragt, schlägt der Test schon in der Zeile mit der Abfrage fehl, bevor er `expect` erreicht.

## 6. Häufige Matcher

| Matcher | Verwendung |
|---------|------------|
| `toBeInTheDocument()` | Prüfen, ob ein Element im DOM existiert |
| `toHaveTextContent("Save")` | Sichtbaren Text in einem Element prüfen (etwa in einer Überschrift oder einem Button) |
| `toHaveValue("Ali")` | Den Wert eines `input`, `select` oder `textarea` prüfen |
| `.textContent` mit `toMatch(/regex/i)` | Text mit einem regulären Ausdruck vergleichen (`i` ignoriert Groß- und Kleinschreibung) |

## 7. Eingaben von Nutzenden simulieren

```jsx
const user = userEvent.setup();
await user.type(input, "Ali");
await user.click(button);
```

- Rufe `userEvent.setup()` am Anfang des Tests auf, noch vor dem Rendern.
- Jede Methode `user.*` gibt ein Promise zurück. Markiere die Testfunktion deshalb mit `async` und warte jede Aktion mit `await` ab.

## 8. Snapshots

Ein Snapshot-Test speichert gerendertes HTML auf der Festplatte und vergleicht spätere Renders mit dieser gespeicherten Ausgabe.

> [!WARNING]
> Setze Snapshots sparsam ein. Sie können bestehen, obwohl die Oberfläche schon kaputt war, als der Snapshot gespeichert wurde (ein **falsch negatives** Ergebnis), und bei harmlosen Änderungen an Satzzeichen oder Tags fehlschlagen (ein **falsch positives** Ergebnis). Beides untergräbt das Vertrauen in deine Tests.

## 9. Kurz zusammengefasst

1. UI-Tests prüfen, was Nutzende sehen und tun, nicht interne Details der Implementierung.
2. Jeder Test folgt drei Schritten: **rendern**, **finden** und **prüfen**.
3. Nimm bevorzugt `getByRole` mit einem Namen, `queryBy`, um zu prüfen, dass etwas fehlt, und `findBy` für asynchrone Elemente.
4. Warte Interaktionen mit `userEvent` in einem `async`-Test immer mit `await` ab.
5. Verwende Snapshots nur wenig und prüfe lieber gezielt das Verhalten.

## Probier es selbst

Schreibe in `describe("Nickname", ...)` einen zweiten Test mit `it(...)`, der den Anfangszustand prüft:

1. Rendere `<Nickname />`.
2. Prüfe, dass der Button `"Save"` im Dokument ist.
3. Bestätige mit `screen.queryByRole("button", { name: "Edit" })` und `.not.toBeInTheDocument()`, dass der Button `"Edit"` erst erscheint, wenn gespeichert wurde.

Wenn du fertig bist, prüfe mit dem [Quiz](../quizzes/quiz.md), was du behalten hast.
