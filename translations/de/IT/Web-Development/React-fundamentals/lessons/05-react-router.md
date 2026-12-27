---
translationOf: 4edefebf2714
title: Clientseitiges Routing mit React Router
description: Richte Routen, verschachtelte Layouts, dynamische URL-Parameter, Fehlerseiten und programmatische Navigation ein und teste Komponenten mit Routen.
duration: 45 Minuten
---

Die folgenden Beispiele bilden die Website einer Veranstaltung nach, mit einer Startseite, einem Verzeichnis des Komitees und den Tracks der Veranstaltung.

## 1. Clientseitiges Routing

Auch Single-Page-Anwendungen brauchen mehrere Ansichten, jede mit ihrer eigenen URL.

- **Website aus mehreren Seiten:** Jeder Klick auf einen Link fordert beim Server ein neues HTML-Dokument an und lädt die Seite im Browser neu.
- **Clientseitiges Routing:** JavaScript fängt den Klick ab, ändert die URL über die **History API** des Browsers und tauscht React-Komponenten auf dem Bildschirm aus, ohne die ganze Seite neu zu laden.
- **Hinweis zur Barrierefreiheit:** Lädt eine Seite komplett neu, erfahren Screenreader, dass eine neue Seite da ist. Beim clientseitigen Routing fehlt dieses Signal, und React Router verschiebt den Fokus nicht für dich. Setze ihn deshalb nach jeder Navigation am besten auf die Hauptüberschrift der neuen Seite.

**React Router** ist die Standardbibliothek für Routing in React. Du ordnest URL-Pfaden die Komponenten zu, die für sie gerendert werden sollen.

## 2. Einen Router hinzufügen

Installiere das Paket:

```bash
npm install react-router
```

Richte den Router in `main.jsx` ein:

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";

import Home from "./Home";
import Committee from "./Committee";

const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "committee", element: <Committee /> },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
```

Jedes Routenobjekt braucht einen `path` und ein `element`. `createBrowserRouter` baut aus dem Array den Router, und `RouterProvider` mountet ihn.

## 3. `Link` statt `<a>`

Ein gewöhnliches `<a href="...">` lädt die Seite im Browser komplett neu. Verwende für die Navigation innerhalb der App `Link` aus `react-router`:

```jsx
import { Link } from "react-router";

const Home = () => {
  return (
    <nav>
      <Link to="/committee">Meet the committee</Link>
    </nav>
  );
};

export default Home;
```

## 4. Verschachtelte Routen, Outlets und Index-Routen

**Verschachtelte Routen** rendern untergeordnete Ansichten in einem gemeinsamen übergeordneten Layout. So bleiben Navigationsleisten oder Kopfzeilen gemountet, und nur der innere Inhalt wechselt.

```jsx
{
  path: "tracks",
  element: <Tracks />,
  children: [
    { index: true, element: <TracksOverview /> },  // matches /tracks
    { path: "workshops", element: <Workshops /> }, // matches /tracks/workshops
    { path: "hackathon", element: <Hackathon /> }, // matches /tracks/hackathon
  ],
}
```

Mit `<Outlet />` markiert die Elternroute, wo die aktive Kindroute gerendert werden soll:

```jsx
import { Outlet } from "react-router";

const Tracks = () => {
  return (
    <div>
      <h1>Tracks</h1>
      <Outlet />
    </div>
  );
};

export default Tracks;
```

- **Pfade von Kindrouten** haben keinen führenden Schrägstrich (`"workshops"`, nicht `"/workshops"`).
- **`index: true`** legt die Kindroute fest, die standardmäßig unter genau dem Pfad der Elternroute gerendert wird.

## 5. Dynamische Segmente (URL-Parameter)

Setze einen Doppelpunkt (`:`) vor ein Segment des Pfads, damit es auf dynamische Werte passt:

```jsx
{ path: "committee/:name", element: <Member /> }
```

In der Komponente liest du den passenden Parameter mit `useParams()` aus:

```jsx
import { useParams } from "react-router";

const Member = () => {
  const { name } = useParams();

  return <h1>{name}</h1>;
};

export default Member;
```

> [!WARNING]
> `/committee/:name` passt auf `/committee/ali` und `/committee/sara`, aber **nicht** auf `/committee` allein. Ohne eine eigene Route `"committee"` (oder eine Index-Route als Kind) landet ein Besuch von `/committee` auf der Fehlerseite.

## 6. Unbekannte URLs behandeln

Mit `errorElement` zeigst du eine freundliche Ersatzseite an, wenn keine Route passt (oder eine Route einen Fehler wirft):

```jsx
import { Link } from "react-router";

const ErrorPage = () => {
  return (
    <div>
      <h1>This page doesn't exist.</h1>
      <Link to="/">Back to the home page</Link>
    </div>
  );
};

export default ErrorPage;
```

```jsx
{
  path: "/",
  element: <Home />,
  errorElement: <ErrorPage />,
}
```

## 7. Die Routen nach `routes.jsx` auslagern

Lagere die Liste deiner Routen in ein eigenes Modul aus:

```jsx
// routes.jsx
import Home from "./Home";
import Member from "./Member";
import ErrorPage from "./ErrorPage";

const routes = [
  { path: "/", element: <Home />, errorElement: <ErrorPage /> },
  { path: "committee/:name", element: <Member /> },
];

export default routes;
```

```jsx
// main.jsx
import { createBrowserRouter } from "react-router";
import routes from "./routes";

const router = createBrowserRouter(routes);
```

> [!TIP]
> Eine eigene `routes.jsx` hält `main.jsx` übersichtlich, und deine Tests können genau dieselbe Konfiguration der Routen importieren, um daraus einen Test-Router im Arbeitsspeicher zu bauen.

## 8. State der Elternroute über `Outlet` weitergeben

Wenn ein übergeordnetes Layout State hält, den Kindrouten brauchen, gib ihn über `<Outlet context={...} />` weiter:

```jsx
// Layout.jsx
import { useState } from "react";
import { Outlet } from "react-router";

const Layout = () => {
  const [members, setMembers] = useState([]);

  return <Outlet context={{ members, setMembers }} />;
};

export default Layout;
```

In jeder verschachtelten Route liest du diesen Wert mit `useOutletContext()` aus:

```jsx
import { useOutletContext } from "react-router";

const MemberList = () => {
  const { members } = useOutletContext();

  return <p>{members.length} members</p>;
};

export default MemberList;
```

Wenn du State unabhängig von den Outlets des Routers zwischen entfernten Teilen eines Komponentenbaums teilen willst, bringt React außerdem seine eingebaute **Context API** mit.

## 9. Geschützte Routen und programmatische Navigation

**Navigieren aus dem Code:** `useNavigate()` gibt eine Funktion zurück, mit der du die URL änderst, nachdem eine Aktion abgeschlossen ist, etwa nach dem Absenden eines Anmeldeformulars:

```jsx
import { useNavigate } from "react-router";

const LoginForm = () => {
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    // After the login request succeeds:
    navigate("/dashboard");
    // navigate(-1) moves one step back in history
  };

  return <form onSubmit={handleSubmit}>{/* inputs */}</form>;
};
```

**Geschützte Routen:** Beschränke den Zugriff auf angemeldete Nutzende, indem du die Liste der Routen abhängig von einer Bedingung aufbaust oder geschützte Ansichten in eine Guard-Komponente mit `<Navigate />` einbettest:

```jsx
import { Navigate } from "react-router";

const ProtectedRoute = ({ isLoggedIn, children }) =>
  isLoggedIn ? children : <Navigate to="/login" replace />;
```

Mit `replace` wird der aktuelle Eintrag im Verlauf ersetzt, sodass die Zurück-Taste des Browsers nicht wieder zur gesperrten Route führt.

## 10. Komponenten mit Routen testen

Komponenten, die `Link`, `useParams` oder `useNavigate` verwenden, werfen einen Fehler, wenn sie außerhalb eines Routers gerendert werden. Verwende in Tests einen Router, der nur im Arbeitsspeicher läuft:

| Situation | Aufbau des Tests |
|-----------|------------|
| Die Komponente rendert nur einen `Link`, und du testest nicht die Navigation | In `<MemoryRouter>` einbetten |
| Die Komponente hängt von Parametern, Outlets, Weiterleitungen oder `errorElement` ab | Mit `createMemoryRouter(routes, { initialEntries })` einen Router bauen und `<RouterProvider />` rendern |

```jsx
import { it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import routes from "./routes";

it("shows the member's name from the URL", () => {
  const router = createMemoryRouter(routes, {
    initialEntries: ["/committee/ali"],
  });

  render(<RouterProvider router={router} />);

  expect(screen.getByRole("heading", { name: "ali" })).toBeInTheDocument();
});
```

## 11. Die Bausteine im Überblick

| Baustein | Was er tut |
|-------|--------------|
| `createBrowserRouter(routes)` | Baut aus einer Liste von Routenobjekten einen Router für den Browser |
| `RouterProvider` | Mountet den Router in der App |
| `<Link to="...">` | Navigiert zu einer Route, ohne die Seite neu zu laden |
| `children` + `<Outlet />` | Rendert verschachtelte Kindrouten in einem gemeinsamen übergeordneten Layout |
| `index: true` | Markiert die Standard-Kindroute eines Pfads |
| `:param` + `useParams()` | Legt dynamische Segmente der URL fest und liest sie aus |
| `errorElement` | Rendert eine Ersatzoberfläche für Routen, die nicht passen oder fehlschlagen |
| `Outlet context` + `useOutletContext()` | Teilt State der Elternroute mit verschachtelten Kindrouten |
| `useNavigate()` / `<Navigate />` | Navigiert programmatisch oder deklarativ |
| `MemoryRouter` / `createMemoryRouter` | Router im Arbeitsspeicher für Unit- und Integrationstests |

## 12. Kurz zusammengefasst

1. Clientseitiges Routing tauscht Komponenten aus, ohne die Seite im Browser neu zu laden.
2. Lege Routen als Objekte der Form `{ path, element }` fest und mounte sie mit `RouterProvider`.
3. Verwende für Routen innerhalb der App immer `<Link>` statt `<a>`.
4. Verwende `children`, `<Outlet />` und `index: true` für verschachtelte Layouts.
5. Verwende `:name` mit `useParams()` für dynamische Segmente und `errorElement` für unbekannte URLs.
6. Exportiere deine Routen aus `routes.jsx`, damit Tests sie mit `createMemoryRouter` wiederverwenden können.

## Probier es selbst

Füge in deiner Konfiguration unter `"tracks"` eine dritte verschachtelte Route für einen Track hinzu (`"talks"`):

1. Füge in `Tracks` Navigationslinks mit `<Link>` hinzu, die auf `workshops`, `hackathon` und `talks` zeigen.
2. Schreibe einen Vitest-Test mit `createMemoryRouter` und `initialEntries: ["/tracks/talks"]`, der bestätigt, dass sowohl die Überschrift `"Tracks"` als auch die Kindansicht `Talks` auf dem Bildschirm erscheinen.
