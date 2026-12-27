---
translationOf: 4a686b77158e
title: Abschlussquiz
description: Mocks, Routen und das Laden von Daten. Schließe zuerst die Lektionen ab.
---

## Aufrufe zählen

Warum prüft Lektion 4 einen Callback mit `toHaveBeenCalledTimes(1)` und nicht mit `toHaveBeenCalled()`?

- [ ] `toHaveBeenCalled()` funktioniert nur mit Mocks, die in `beforeEach` erzeugt wurden
- [x] `toHaveBeenCalled()` besteht auch, wenn ein Klick die Funktion zweimal aufruft
- [ ] `toHaveBeenCalledTimes(1)` prüft außerdem die Argumente des Aufrufs

Explanation: `toHaveBeenCalled()` besteht bei jeder Anzahl von Aufrufen ab einem. Ein Fehler, der `onConfirm` pro Klick zweimal ausführt, bliebe also unbemerkt. Die Argumente prüfst du mit `toHaveBeenCalledWith(...)`.

## Ein benannter Export

`SeatCounter` wechselt von `export default` zu `export function SeatCounter`, und `EventSummary` importiert jetzt `{ SeatCounter }`. Was muss sich am `vi.mock("./SeatCounter", ...)` des Tests ändern?

- [x] Die Factory muss `{ SeatCounter: ... }` statt `{ default: ... }` zurückgeben
- [ ] Nichts, denn `vi.mock` ersetzt jeden Export der Datei von selbst
- [ ] Der Test muss `SeatCounter` ebenfalls importieren

Explanation: Mit einer Factory exportiert die gemockte Datei genau das, was die Factory zurückgibt, und sonst nichts. Die Attrappe muss unter demselben Namen liegen, den `EventSummary` importiert.

## Eine fehlende Route

Die Routen sind `{ path: "/", element: <Home />, errorElement: <ErrorPage /> }` und `{ path: "committee/:name", element: <Member /> }`. Was sieht jemand, der `/committee` aufruft?

- [ ] Die Seite `Member` mit einem leeren Namen
- [ ] Die Startseite
- [x] Die Fehlerseite

Explanation: `committee/:name` braucht einen Wert nach `/committee/`, deshalb passt `/committee` allein auf keine Route. React Router zeigt dann das `errorElement` der Wurzelroute. Damit dort etwas erscheint, füge eine Route `"committee"` hinzu.

## Link oder a

Warum verwenden die Lektionen für Seiten derselben App `<Link to="/committee">` statt `<a href="/committee">`?

- [ ] Ein `<a>` kann nicht auf eine Route zeigen, die mit `createBrowserRouter` erstellt wurde
- [x] Ein `<a>` lädt die ganze Seite neu, wodurch der State jeder Komponente zurückgesetzt wird
- [ ] Ein `<a>` öffnet die Seite immer in einem neuen Tab

Explanation: Ein `<a>` erreicht die Route zwar, aber über ein komplettes Neuladen der Seite: Der Browser lädt die Seite erneut herunter, und React fängt bei null an. `<Link>` ändert die URL und tauscht die Komponenten aus, ohne neu zu laden.

## Ein 404 von der API

Der Server beantwortet `fetch("/api/speakers")` mit `404 Not Found`, und der Code prüft `response.ok` nicht. Was passiert?

- [ ] Das Promise von `fetch` wird abgelehnt, und der `catch`-Block bekommt einen Fehler „404“
- [x] Das Promise von `fetch` wird erfüllt, und der Code macht mit `response.json()` weiter, als hätte die Anfrage geklappt
- [ ] React zeigt seine eigene Fehlerseite

Explanation: `fetch` lehnt sein Promise nur ab, wenn gar keine Antwort ankommt, zum Beispiel wenn das Netzwerk ausgefallen ist. Ein `404` oder ein `500` ist trotzdem eine Antwort. Ohne die Prüfung versucht der Code, die Fehlerseite als JSON zu lesen, was mit einem verwirrenden Parse-Fehler scheitert, oder er speichert sie, als wären es die Daten.

## Ein Wasserfall

`EventPage` lädt eine Veranstaltung und rendert `<SessionList />` erst, wenn die Veranstaltung angekommen ist. `SessionList` lädt dann in einem eigenen Effekt die Sessions. Was ist daran falsch, und wie behebst du es?

- [ ] Die beiden Anfragen laufen gleichzeitig und überschreiben gegenseitig ihren State, deshalb braucht `SessionList` ein eigenes Flag `loading`
- [x] Die Anfrage nach den Sessions wartet auf die Anfrage nach der Veranstaltung. Starte deshalb beide in `EventPage` mit `Promise.all` und gib die Sessions als Prop nach unten weiter
- [ ] `SessionList` rendert, bevor die Veranstaltung ankommt, und stürzt ab, deshalb gehört es in einen `try`-Block

Explanation: Die zweite Anfrage kann erst starten, wenn die erste fertig ist und `SessionList` gerendert wurde, deshalb addieren sich die beiden Wartezeiten. Wenn die Anfragen nicht voneinander abhängen und du beide in der Elternkomponente startest, wartet die Seite nur so lange wie auf die langsamere der beiden.
