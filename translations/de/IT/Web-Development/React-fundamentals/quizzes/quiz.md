---
translationOf: 013e7660490f
title: Prüfe dein Wissen
description: Fünf Fragen zu Komponenten, State, Effekten und Tests.
---

## Question 1

Was bekommt `LikeButton` in `<LikeButton likes="{likes}" />` als Prop `likes`?

- [ ] Die aktuelle Anzahl der Likes
- [x] Den Text `{likes}`, mitsamt den Klammern
- [ ] Nichts: React meldet einen Syntaxfehler

Explanation: Anführungszeichen machen eine Prop zu einem String, geschweifte Klammern machen sie zu einem JavaScript-Ausdruck. Innerhalb der Anführungszeichen sind die Klammern gewöhnliche Zeichen, deshalb zeigt der Button `{likes}` statt einer Zahl. Um den Wert zu übergeben, schreibst du `likes={likes}`.

## Question 2

Eine Seite rendert `<ApplauseButton />` zweimal. Du klickst dreimal auf den ersten Button. Was zeigen die beiden an?

- [ ] Beide zeigen `Claps: 3`, weil sie dieselbe Komponente sind
- [x] Der erste zeigt `Claps: 3`, der zweite `Claps: 0`
- [ ] Beide zeigen noch `Claps: 0`, weil Änderungen am State ein Neuladen erfordern

Explanation: Jede gerenderte Komponente hat ihren eigenen State, auch wenn beide aus derselben Funktion stammen. Damit zwei Komponenten denselben Wert zeigen, hebst du den State in ihre gemeinsame Elternkomponente an und gibst ihn als Prop nach unten weiter.

## Question 3

Ein Effekt startet mit `setInterval` einen Timer, hat `[]` als Abhängigkeiten und gibt keine Cleanup-Funktion zurück. Was macht der Timer im Entwicklungsmodus innerhalb von `<StrictMode>`?

- [ ] Er zählt eine Sekunde pro Sekunde, weil `[]` den Effekt nur einmal ausführt
- [x] Er zählt zwei Sekunden pro Sekunde
- [ ] Er startet gar nicht, weil `<StrictMode>` Timer blockiert

Explanation: Im Entwicklungsmodus mountet `<StrictMode>` die Komponente, unmountet sie und mountet sie erneut. Der Effekt läuft zweimal, und weil nichts den ersten Timer stoppt, aktualisieren zwei Timer denselben State. Gibt der Effekt `() => clearInterval(timerId)` zurück, ist das Problem behoben, in der Entwicklung wie im Produktivbetrieb.

## Question 4

Was davon gehört in `useEffect`?

- [x] `document.title` aktualisieren, wenn sich `eventTitle` ändert
- [x] Auf das Ereignis `resize` des Fensters hören
- [ ] `totalCost` aus `ticketPrice` und `ticketCount` berechnen
- [ ] Ein Formular absenden, wenn jemand auf „Anmelden“ klickt

Explanation: Ein Effekt hält eine Komponente im Gleichschritt mit etwas außerhalb von React, etwa mit dem Browser-Tab oder dem Fenster. Einen Wert, den du aus Props oder State berechnen kannst, berechnest du beim Rendern, und was Nutzende tun, gehört in einen Event-Handler.

## Question 5

Du willst prüfen, dass der Button „Edit“ noch nicht auf dem Bildschirm ist. Welche Abfrage übergibst du an `expect(...).not.toBeInTheDocument()`?

- [ ] `screen.getByRole("button", { name: "Edit" })`
- [x] `screen.queryByRole("button", { name: "Edit" })`
- [ ] `screen.findByRole("button", { name: "Edit" })`

Explanation: `getByRole` wirft einen Fehler, wenn nichts passt, und der Test schlägt fehl, bevor `expect` läuft. `findByRole` dient dazu, zu warten, bis ein Element erscheint: Es gibt ein Promise zurück, kein Element, und das Promise wird abgelehnt, wenn das Element nie erscheint. `queryByRole` gibt `null` zurück, und `null` ist nicht im Dokument.
