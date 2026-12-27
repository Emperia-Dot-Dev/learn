---
translationOf: 4edefebf2714
title: Enrutamiento en el cliente con React Router
description: Configura rutas, layouts anidados, parámetros dinámicos en la URL, páginas de error, navegación programática y pruebas del router.
duration: 45 minutos
---

Los ejemplos de esta lección representan el sitio web de un evento, con una página de inicio, un directorio del comité y los itinerarios del evento.

## 1. Enrutamiento en el cliente

Las aplicaciones de una sola página también necesitan varias vistas, cada una con su propia URL.

- **Sitio de varias páginas:** cada clic en un enlace pide al servidor un documento HTML nuevo y recarga el navegador.
- **Enrutamiento en el cliente:** JavaScript intercepta el clic, actualiza la URL mediante la **History API** del navegador y cambia los componentes de React en pantalla sin recargar la página entera.
- **Nota sobre accesibilidad:** cuando se carga una página completa, los lectores de pantalla anuncian que ha llegado una página nueva. El enrutamiento en el cliente se salta esa señal, y React Router no mueve el foco por ti, así que plantéate moverlo al encabezado principal de la nueva página después de cada navegación.

**React Router** es la biblioteca de enrutamiento estándar de React. Con ella asocias las rutas de las URL a los componentes que deben renderizarse en cada una.

## 2. Añadir un router

Instala el paquete:

```bash
npm install react-router
```

Configura el router en `main.jsx`:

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

Cada objeto de ruta necesita un `path` y un `element`. `createBrowserRouter` construye el router a partir del array, y `RouterProvider` lo monta.

## 3. `Link` en lugar de `<a>`

Un `<a href="...">` normal provoca una recarga completa del navegador. Para la navegación interna, usa `Link` de `react-router`:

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

## 4. Rutas anidadas, outlets y rutas índice

Las **rutas anidadas** renderizan vistas hijas dentro de un layout padre compartido, de modo que las barras de navegación o las cabeceras de la página siguen montadas mientras solo cambia el contenido interior.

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

El padre indica con `<Outlet />` dónde debe renderizarse el hijo activo:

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

- Las **rutas hijas** no llevan la barra inicial (`"workshops"`, no `"/workshops"`).
- **`index: true`** define el hijo predeterminado que se renderiza en la ruta exacta del padre.

## 5. Segmentos dinámicos (parámetros de URL)

Pon dos puntos (`:`) delante de un segmento de la ruta para que acepte valores dinámicos:

```jsx
{ path: "committee/:name", element: <Member /> }
```

Lee el parámetro encontrado dentro del componente con `useParams()`:

```jsx
import { useParams } from "react-router";

const Member = () => {
  const { name } = useParams();

  return <h1>{name}</h1>;
};

export default Member;
```

> [!WARNING]
> `/committee/:name` coincide con `/committee/ali` y `/committee/sara`, pero **no** coincide con `/committee` a secas. Sin una ruta `"committee"` aparte (o un hijo índice), quien visite `/committee` acabará en la página de error.

## 6. Gestionar las URL desconocidas

Usa `errorElement` para mostrar una página alternativa amigable cuando ninguna ruta coincide (o cuando una ruta lanza un error):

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

## 7. Mover las rutas a `routes.jsx`

Extrae la lista de rutas a su propio módulo:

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
> Tener `routes.jsx` por separado mantiene limpio `main.jsx` y permite que tus pruebas importen exactamente la misma configuración de rutas para crear un router de prueba en memoria.

## 8. Pasar el estado del padre a través de `Outlet`

Cuando un layout padre tiene un estado que necesitan las rutas hijas, pásalo mediante `<Outlet context={...} />`:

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

Lee ese valor dentro de cualquier ruta anidada con `useOutletContext()`:

```jsx
import { useOutletContext } from "react-router";

const MemberList = () => {
  const { members } = useOutletContext();

  return <p>{members.length} members</p>;
};

export default MemberList;
```

Para compartir estado entre partes no relacionadas de un árbol de componentes, fuera de los outlets del router, React también ofrece su propia **Context API**.

## 9. Rutas protegidas y navegación programática

**Navegar desde el código:** `useNavigate()` devuelve una función que cambia la URL cuando termina una acción, como enviar un formulario de inicio de sesión:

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

**Rutas protegidas:** limita el acceso a los usuarios autenticados, ya sea construyendo la lista de rutas de forma condicional o envolviendo las vistas protegidas en un componente de protección que use `<Navigate />`:

```jsx
import { Navigate } from "react-router";

const ProtectedRoute = ({ isLoggedIn, children }) =>
  isLoggedIn ? children : <Navigate to="/login" replace />;
```

Pasar `replace` sustituye la entrada actual del historial, de modo que, si el usuario pulsa el botón Atrás del navegador, no vuelve a la ruta bloqueada.

## 10. Probar componentes con rutas

Los componentes que usan `Link`, `useParams` o `useNavigate` lanzan un error si se renderizan fuera de un router. En las pruebas, usa un router en memoria:

| Situación | Configuración de la prueba |
|-----------|------------|
| El componente solo renderiza un `Link` y no estás probando la navegación | Envuélvelo en `<MemoryRouter>` |
| El componente depende de parámetros, outlets, redirecciones o `errorElement` | Crea `createMemoryRouter(routes, { initialEntries })` y renderiza `<RouterProvider />` |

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

## 11. Referencia pieza por pieza

| Pieza | Qué hace |
|-------|--------------|
| `createBrowserRouter(routes)` | Construye un router del navegador a partir de una lista de objetos de ruta |
| `RouterProvider` | Monta el router en la aplicación |
| `<Link to="...">` | Navega a una ruta sin recargar la página |
| `children` + `<Outlet />` | Renderiza rutas hijas anidadas dentro de un layout padre compartido |
| `index: true` | Marca la ruta hija predeterminada de una ruta padre |
| `:param` + `useParams()` | Define y lee segmentos dinámicos de la URL |
| `errorElement` | Renderiza una interfaz alternativa para las rutas que no coinciden o que fallan |
| `Outlet context` + `useOutletContext()` | Comparte el estado de la ruta padre con las rutas hijas anidadas |
| `useNavigate()` / `<Navigate />` | Navega de forma programática o declarativa |
| `MemoryRouter` / `createMemoryRouter` | Routers en memoria para pruebas unitarias y de integración |

## 12. Resumen rápido

1. El enrutamiento en el cliente cambia los componentes sin recargar el navegador.
2. Define las rutas como objetos `{ path, element }` y móntalas con `RouterProvider`.
3. Usa siempre `<Link>` en lugar de `<a>` para las rutas internas.
4. Usa `children`, `<Outlet />` e `index: true` para los layouts anidados.
5. Usa `:name` con `useParams()` para los segmentos dinámicos, y `errorElement` para las URL desconocidas.
6. Exporta tus rutas desde `routes.jsx` para que las pruebas puedan reutilizarlas con `createMemoryRouter`.

## Pruébalo tú

Añade a tu configuración de rutas una tercera ruta de itinerario (`"talks"`), anidada bajo `"tracks"`:

1. Añade dentro de `Tracks` varios `<Link>` de navegación que apunten a `workshops`, `hackathon` y `talks`.
2. Escribe una prueba de Vitest que use `createMemoryRouter` con `initialEntries: ["/tracks/talks"]` y confirme que en pantalla aparecen tanto el encabezado `"Tracks"` como la vista hija `Talks`.
