---
translationOf: 52a5d1dcc89d
title: Callbacks und Komponenten mocken
description: Isoliere Komponententests, indem du Callback-Props mit vi.fn() überwachst und Kindkomponenten mit vi.mock() durch Platzhalter ersetzt.
duration: 35 Minuten
---

## 1. Was ist Mocking?

Wenn du eine React-Komponente testest, willst du **ein bestimmtes Verhalten** prüfen, ohne dich auf den Rest der App zu verlassen. Beim **Mocking** ersetzt du eine echte Abhängigkeit, etwa eine Callback-Funktion der Elternkomponente oder eine schwergewichtige Kindkomponente, durch eine einfache Attrappe, die dein Test steuert.

Es gibt zwei gängige Arten von Mocks:

- **Einen Callback mocken (`vi.fn()`):** Ein Button bekommt von seiner Elternkomponente eine Funktion `onConfirm`. Dem Test ist egal, ob die Elternkomponente etwas auf einem Server speichert oder einen Dialog schließt. Wichtig ist nur, dass ein Klick auf den Button **`onConfirm` zum richtigen Zeitpunkt aufruft**.
- **Eine Kindkomponente mocken (`vi.mock()`):** Rendert eine Komponente ein aufwendiges Kind-Widget (etwa ein Diagramm oder einen Live-Sitzplan), ersetzt du dieses Kind durch einen minimalen Platzhalter und testest die Elternkomponente sauber für sich allein.

> [!NOTE]
> Verwende `vi.mock()` nur, wenn eine Kindkomponente wirklich im Weg ist. Bei kleinen, einfachen Komponenten gibt dir ein Test, der Eltern- und Kindkomponente gemeinsam rendert, mehr Sicherheit.

## 2. Einen Callback mit `vi.fn()` testen

Hier ist ein Button, mit dem man auf der Seite einer Veranstaltung seine Teilnahme zusagt (RSVP). Er hat keinen eigenen State, sondern ruft bei einem Klick einfach `onConfirm` auf:

```jsx
// RsvpButton.jsx
export function RsvpButton({ onConfirm }) {
  return (
    <button type="button" onClick={onConfirm}>
      Confirm RSVP
    </button>
  );
}
```

`vi.fn()` von Vitest erzeugt eine **Spy-Funktion**, die von sich aus nichts tut, aber jeden Aufruf aufzeichnet:

```jsx
// RsvpButton.test.jsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RsvpButton } from "./RsvpButton";

describe("RsvpButton", () => {
  it("renders a button labeled 'Confirm RSVP'", () => {
    // Pass an empty function because this test only checks the rendered button
    render(<RsvpButton onConfirm={() => {}} />);

    const button = screen.getByRole("button", { name: "Confirm RSVP" });
    expect(button).toBeInTheDocument();
  });

  it("calls onConfirm once when clicked", async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();

    render(<RsvpButton onConfirm={onConfirm} />);

    const button = screen.getByRole("button", { name: "Confirm RSVP" });
    await user.click(button);

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("does not call onConfirm before being clicked", () => {
    const onConfirm = vi.fn();

    render(<RsvpButton onConfirm={onConfirm} />);

    expect(onConfirm).not.toHaveBeenCalled();
  });
});
```

**Was diese drei Tests prüfen:**
1. **Rendern:** Der Button erscheint mit der erwarteten zugänglichen Beschriftung.
2. **Verhalten:** Ein Klick ruft `onConfirm` genau einmal auf.
3. **Keine versehentlichen Aufrufe:** Das bloße Mounten des Buttons löst `onConfirm` nicht aus (so fallen Fehler auf wie ein versehentlich geschriebenes `onClick={onConfirm()}`).

> [!TIP]
> Nimm lieber `toHaveBeenCalledTimes(1)` als `toHaveBeenCalled()`. `toHaveBeenCalled()` besteht bei *jeder* Anzahl von 1 an. Ein Fehler, der `onConfirm` bei einem einzigen Klick zweimal auslöst, würde also unbemerkt durchrutschen.

### Best Practices für die Vorbereitung

- **Erzeuge in jedem Test ein neues `vi.fn()`**, damit die Aufrufe eines Tests nie in einem anderen mitgezählt werden.
- **Rufe `userEvent.setup()` vor `render(...)` auf.**
- **Lass `render` und `userEvent` in jedem einzelnen Test** (oder in einer kleinen Hilfsfunktion, die jeder Test aufruft), statt sie in `beforeEach` zu verlagern.

## 3. Eine Kindkomponente mit `vi.mock()` mocken

Angenommen, `EventSummary` zeigt eine Überschrift und gibt `seatsLeft` an eine aufwendige Komponente `SeatCounter` weiter:

```jsx
// EventSummary.jsx
import SeatCounter from "./SeatCounter";

export function EventSummary({ title, seatsLeft }) {
  return (
    <section>
      <h1>{title}</h1>
      <SeatCounter seatsLeft={seatsLeft} />
    </section>
  );
}
```

Du kannst `./SeatCounter` durch eine winzige Attrappe ersetzen. Dann prüft der Test nur, dass `EventSummary` seinen Titel rendert und die richtige Prop `seatsLeft` weitergibt:

```jsx
// EventSummary.test.jsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { EventSummary } from "./EventSummary";

// Replace the default export with a minimal stand-in component
vi.mock("./SeatCounter", () => ({
  default: ({ seatsLeft }) => (
    <div data-testid="mock-seats">{seatsLeft} seats remaining</div>
  ),
}));

describe("EventSummary", () => {
  it("renders the event title and passes seatsLeft to SeatCounter", () => {
    render(<EventSummary title="React Meetup" seatsLeft={12} />);

    expect(
      screen.getByRole("heading", { name: "React Meetup" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("mock-seats")).toHaveTextContent(
      "12 seats remaining"
    );
  });
});
```

Die Factory des Mocks gibt `{ default: ... }` zurück, weil `SeatCounter` einen Default-Export verwendet. Nutzt eine Kindkomponente einen benannten Export (`export function SeatCounter`), gib stattdessen `{ SeatCounter: ... }` zurück.

## 4. Arrange, Act, Assert

Gliedere jeden Test in drei klare Phasen:

| Phase | Zweck | Beispiel aus Test 2 |
|-------|---------|---------------------|
| **Arrange** (vorbereiten) | Mocks, die Sitzung von user-event, die gerenderte Oberfläche und die Abfragen nach Elementen vorbereiten | `vi.fn()`, `userEvent.setup()`, `render(...)`, `screen.getByRole(...)` |
| **Act** (handeln) | Die Aktion der Nutzenden ausführen | `await user.click(button)` |
| **Assert** (prüfen) | Das Ergebnis prüfen | `expect(onConfirm).toHaveBeenCalledTimes(1)` |

## 5. Kurz zusammengefasst

1. Mocking ersetzt eine echte Abhängigkeit durch eine einfache Attrappe, damit Tests fokussiert bleiben.
2. `vi.fn()` erzeugt eine Spy-Funktion, die aufzeichnet, ob und wie oft sie aufgerufen wurde.
3. Prüfe beides: dass ein Callback bei einer Interaktion ausgelöst wird und dass er beim Mounten still bleibt.
4. Verwende `toHaveBeenCalledTimes(n)` für eine genaue Anzahl von Aufrufen.
5. Erzeuge Mocks und rufe `userEvent.setup()` in jedem Test auf, damit sich Tests keinen Zustand teilen.
6. Verwende `vi.mock()` sparsam, um eine Elternkomponente von einer aufwendigen Kindkomponente zu trennen, und richte dich dabei nach der Art, wie die Kindkomponente exportiert wird.
7. Baue jeden Test nach **Arrange, Act, Assert** auf.

## Probier es selbst

Erweitere `RsvpButton` um eine Prop `disabled` (`<button type="button" onClick={onConfirm} disabled={disabled}>`). Schreibe dann einen Test mit `vi.fn()` und `userEvent`, der auf einen deaktivierten `RsvpButton` klickt und bestätigt:

1. Der Button ist deaktiviert (`expect(button).toBeDisabled()`).
2. `onConfirm` wurde **kein einziges Mal** aufgerufen (`expect(onConfirm).not.toHaveBeenCalled()`).
