---
title: "Client-Side Routing with React Router"
description: "Configure routes, nested layouts, dynamic URL parameters, error pages, programmatic navigation, and router tests."
order: 5
duration: "45 minutes"
---

The examples below model an event website with a home page, a committee directory, and event tracks.

## 1. Client-side routing

Single-page applications still need multiple views, each with its own URL.

- **Multi-page site:** every link click asks the server for a fresh HTML document and reloads the browser.
- **Client-side routing:** JavaScript intercepts the click, updates the URL through the browser's **History API**, and swaps React components on screen without a full reload.
- **Accessibility note:** a full page load tells screen readers that a new page has arrived. Client-side routing skips that signal, and React Router does not move the focus for you, so consider moving it to the new page's main heading after each navigation.

**React Router** is the standard routing library for React. You map URL paths to the components that should render for them.

## 2. Adding a router

Install the package:

```bash
npm install react-router
```

Configure the router in `main.jsx`:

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

Each route object requires a `path` and an `element`. `createBrowserRouter` builds the router from the array, and `RouterProvider` mounts it.

## 3. `Link` instead of `<a>`

A regular `<a href="...">` triggers a full browser reload. Use `Link` from `react-router` for internal navigation:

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

## 4. Nested routes, outlets, and index routes

**Nested routes** render child views inside a shared parent layout so navigation bars or headers stay mounted while only the inner content changes.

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

The parent marks where the active child should render using `<Outlet />`:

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

- **Child paths** omit the leading slash (`"workshops"`, not `"/workshops"`).
- **`index: true`** sets the default child rendered at the parent's exact path.

## 5. Dynamic segments (URL parameters)

Prefix a path segment with a colon (`:`) to match dynamic values:

```jsx
{ path: "committee/:name", element: <Member /> }
```

Read the matched parameter inside the component with `useParams()`:

```jsx
import { useParams } from "react-router";

const Member = () => {
  const { name } = useParams();

  return <h1>{name}</h1>;
};

export default Member;
```

> [!WARNING]
> `/committee/:name` matches `/committee/ali` and `/committee/sara`, but it does **not** match plain `/committee`. Without a separate `"committee"` route (or an index child), visiting `/committee` falls through to the error page.

## 6. Handling unknown URLs

Use `errorElement` to display a friendly fallback page when no route matches (or when a route throws):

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

## 7. Refactoring into `routes.jsx`

Extract your route list into its own module:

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
> Keeping `routes.jsx` separate keeps `main.jsx` clean and lets your tests import the exact same route configuration to build an in-memory test router.

## 8. Passing parent state through `Outlet`

When a parent layout holds state that child routes need, pass it via `<Outlet context={...} />`:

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

Read that value inside any nested route with `useOutletContext()`:

```jsx
import { useOutletContext } from "react-router";

const MemberList = () => {
  const { members } = useOutletContext();

  return <p>{members.length} members</p>;
};

export default MemberList;
```

For sharing state across unrelated parts of a component tree outside router outlets, React also provides its built-in **Context API**.

## 9. Protected routes and programmatic navigation

**Navigating from code:** `useNavigate()` returns a function to change the URL after an action completes, such as submitting a login form:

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

**Protected routes:** restrict access to authenticated users either by building the route list conditionally or by wrapping protected views in a guard component using `<Navigate />`:

```jsx
import { Navigate } from "react-router";

const ProtectedRoute = ({ isLoggedIn, children }) =>
  isLoggedIn ? children : <Navigate to="/login" replace />;
```

Passing `replace` swaps the current history entry so pressing the browser's Back button does not send the user back to the blocked route.

## 10. Testing routed components

Components using `Link`, `useParams`, or `useNavigate` throw an error if rendered outside a router. Use an in-memory router in tests:

| Situation | Test setup |
|-----------|------------|
| Component only renders a `Link` and you are not testing navigation | Wrap it in `<MemoryRouter>` |
| Component relies on params, outlets, redirects, or `errorElement` | Build `createMemoryRouter(routes, { initialEntries })` and render `<RouterProvider />` |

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

## 11. Piece-by-piece reference

| Piece | What it does |
|-------|--------------|
| `createBrowserRouter(routes)` | Builds a browser router from a list of route objects |
| `RouterProvider` | Mounts the router in the app |
| `<Link to="...">` | Navigates to a route without reloading the page |
| `children` + `<Outlet />` | Renders nested child routes inside a shared parent layout |
| `index: true` | Marks the default child route for a parent path |
| `:param` + `useParams()` | Defines and reads dynamic URL segments |
| `errorElement` | Renders a fallback UI for unmatched or failing routes |
| `Outlet context` + `useOutletContext()` | Shares parent route state with nested child routes |
| `useNavigate()` / `<Navigate />` | Navigates programmatically or declaratively |
| `MemoryRouter` / `createMemoryRouter` | In-memory routers for unit and integration tests |

## 12. Quick summary

1. Client-side routing swaps components without reloading the browser.
2. Define routes as `{ path, element }` objects and mount them with `RouterProvider`.
3. Always use `<Link>` instead of `<a>` for internal routes.
4. Use `children`, `<Outlet />`, and `index: true` for nested layouts.
5. Use `:name` with `useParams()` for dynamic segments, and `errorElement` for unknown URLs.
6. Export your routes from `routes.jsx` so tests can reuse them with `createMemoryRouter`.

## Try it yourself

Add a third nested track route (`"talks"`) under `"tracks"` in your route config:

1. Add navigation `<Link>`s inside `Tracks` pointing to `workshops`, `hackathon`, and `talks`.
2. Write a Vitest test using `createMemoryRouter` with `initialEntries: ["/tracks/talks"]` that confirms both the `"Tracks"` heading and the `Talks` child view appear on screen.
