---
translationOf: 4edefebf2714
title: Routage côté client avec React Router
description: Configurez des routes, des layouts imbriqués, des paramètres d’URL dynamiques, des pages d’erreur, la navigation depuis le code et des tests du routeur.
duration: 45 minutes
---

Les exemples ci-dessous représentent le site d’un événement, avec une page d’accueil, l’annuaire du comité et les thématiques de l’événement.

## 1. Le routage côté client

Les applications monopages ont malgré tout besoin de plusieurs vues, chacune avec sa propre URL.

- **Site multipage :** chaque clic sur un lien demande au serveur un nouveau document HTML et recharge le navigateur.
- **Routage côté client :** JavaScript intercepte le clic, met à jour l’URL grâce à l’**API History** du navigateur et remplace les composants React à l’écran, sans recharger toute la page.
- **Accessibilité :** un chargement complet de la page signale aux lecteurs d’écran qu’une nouvelle page est arrivée. Le routage côté client saute ce signal, et React Router ne déplace pas le focus à votre place : pensez donc à le placer sur le titre principal de la nouvelle page après chaque navigation.

**React Router** est la bibliothèque de routage de référence pour React. Vous y associez des chemins d’URL aux composants à afficher pour chacun d’eux.

## 2. Ajouter un routeur

Installez le paquet :

```bash
npm install react-router
```

Configurez le routeur dans `main.jsx` :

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

Chaque objet route demande un `path` et un `element`. `createBrowserRouter` construit le routeur à partir du tableau, et `RouterProvider` le monte.

## 3. `Link` plutôt que `<a>`

Un `<a href="...">` classique provoque un rechargement complet du navigateur. Pour la navigation interne, utilisez `Link`, de `react-router` :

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

## 4. Routes imbriquées, outlets et routes index

Les **routes imbriquées** affichent des vues enfants à l’intérieur d’un layout parent partagé : les barres de navigation ou les en-têtes restent montés, et seul le contenu intérieur change.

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

Le parent indique où afficher l’enfant actif avec `<Outlet />` :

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

- **Les chemins enfants** ne commencent pas par une barre oblique (`"workshops"`, et non `"/workshops"`).
- **`index: true`** définit l’enfant affiché par défaut sur le chemin exact du parent.

## 5. Segments dynamiques (paramètres d’URL)

Faites précéder un segment du chemin de deux-points (`:`) pour qu’il accepte des valeurs dynamiques :

```jsx
{ path: "committee/:name", element: <Member /> }
```

Lisez le paramètre reconnu dans le composant avec `useParams()` :

```jsx
import { useParams } from "react-router";

const Member = () => {
  const { name } = useParams();

  return <h1>{name}</h1>;
};

export default Member;
```

> [!WARNING]
> `/committee/:name` correspond à `/committee/ali` et à `/committee/sara`, mais **pas** à `/committee` tout court. Sans route `"committee"` distincte (ou sans enfant index), une visite sur `/committee` aboutit à la page d’erreur.

## 6. Gérer les URL inconnues

Utilisez `errorElement` pour afficher une page de secours accueillante quand aucune route ne correspond (ou quand une route lève une erreur) :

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

## 7. Déplacer les routes dans `routes.jsx`

Placez la liste des routes dans un module à part :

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
> Garder `routes.jsx` à part allège `main.jsx`, et permet à vos tests d’importer exactement la même configuration de routes pour construire un routeur de test en mémoire.

## 8. Transmettre l’état du parent avec `Outlet`

Quand un layout parent contient un état dont les routes enfants ont besoin, transmettez-le avec `<Outlet context={...} />` :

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

Lisez cette valeur dans n’importe quelle route imbriquée avec `useOutletContext()` :

```jsx
import { useOutletContext } from "react-router";

const MemberList = () => {
  const { members } = useOutletContext();

  return <p>{members.length} members</p>;
};

export default MemberList;
```

Pour partager un état entre des parties d’un arbre de composants qui n’ont pas de lien entre elles, en dehors des outlets du routeur, React propose aussi son **API Context** intégrée.

## 9. Routes protégées et navigation depuis le code

**Naviguer depuis le code :** `useNavigate()` renvoie une fonction qui change l’URL une fois une action terminée, par exemple après l’envoi d’un formulaire de connexion :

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

**Routes protégées :** réservez l’accès aux utilisateurs connectés, soit en construisant la liste des routes selon une condition, soit en enveloppant les vues protégées dans un composant de garde qui utilise `<Navigate />` :

```jsx
import { Navigate } from "react-router";

const ProtectedRoute = ({ isLoggedIn, children }) =>
  isLoggedIn ? children : <Navigate to="/login" replace />;
```

Passer `replace` remplace l’entrée actuelle de l’historique : le bouton Retour du navigateur ne ramène donc pas l’utilisateur sur la route bloquée.

## 10. Tester des composants routés

Les composants qui utilisent `Link`, `useParams` ou `useNavigate` lèvent une erreur s’ils sont affichés en dehors d’un routeur. Dans les tests, utilisez un routeur en mémoire :

| Situation | Mise en place du test |
|-----------|------------|
| Le composant affiche seulement un `Link`, et vous ne testez pas la navigation | Enveloppez-le dans `<MemoryRouter>` |
| Le composant dépend de paramètres, d’outlets, de redirections ou de `errorElement` | Construisez `createMemoryRouter(routes, { initialEntries })` et affichez `<RouterProvider />` |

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

## 11. Référence, pièce par pièce

| Pièce | Ce qu’elle fait |
|-------|--------------|
| `createBrowserRouter(routes)` | Construit un routeur pour le navigateur à partir d’une liste d’objets route |
| `RouterProvider` | Monte le routeur dans l’application |
| `<Link to="...">` | Navigue vers une route sans recharger la page |
| `children` + `<Outlet />` | Affiche les routes enfants imbriquées dans un layout parent partagé |
| `index: true` | Désigne la route enfant par défaut d’un chemin parent |
| `:param` + `useParams()` | Définit et lit les segments dynamiques de l’URL |
| `errorElement` | Affiche une interface de secours pour les routes introuvables ou en échec |
| `Outlet context` + `useOutletContext()` | Partage l’état de la route parente avec les routes enfants imbriquées |
| `useNavigate()` / `<Navigate />` | Navigue depuis le code ou de façon déclarative |
| `MemoryRouter` / `createMemoryRouter` | Des routeurs en mémoire pour les tests unitaires et d’intégration |

## 12. Résumé

1. Le routage côté client remplace les composants sans recharger le navigateur.
2. Définissez les routes sous forme d’objets `{ path, element }` et montez-les avec `RouterProvider`.
3. Pour les routes internes, utilisez toujours `<Link>` plutôt que `<a>`.
4. Utilisez `children`, `<Outlet />` et `index: true` pour les layouts imbriqués.
5. Utilisez `:name` avec `useParams()` pour les segments dynamiques, et `errorElement` pour les URL inconnues.
6. Exportez vos routes depuis `routes.jsx`, pour que les tests puissent les réutiliser avec `createMemoryRouter`.

## À vous de jouer

Dans votre configuration de routes, ajoutez une troisième route imbriquée (`"talks"`) sous `"tracks"` :

1. Dans `Tracks`, ajoutez des `<Link>` de navigation vers `workshops`, `hackathon` et `talks`.
2. Écrivez un test Vitest qui utilise `createMemoryRouter` avec `initialEntries: ["/tracks/talks"]`, et qui vérifie que le titre `"Tracks"` et la vue enfant `Talks` apparaissent tous les deux à l’écran.
