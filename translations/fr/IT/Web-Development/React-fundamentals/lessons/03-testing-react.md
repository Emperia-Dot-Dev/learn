---
translationOf: 10ce397035be
title: Tester des composants React
description: Écrivez des tests d’interface fiables avec Vitest, React Testing Library, des queries accessibles et user-event.
duration: 35 minutes
---

## 1. Pourquoi tester l’interface

Des tests qui ne vérifient que la logique des fonctions utilitaires peuvent rester au vert alors que l’écran est cassé : le mauvais libellé s’affiche, ou un clic sur un bouton ne fait rien. Les tests d’interface vérifient ce que l’utilisateur **voit** réellement et ce qu’il peut **faire**, et repèrent les régressions avant la mise en production.

## 2. La boîte à outils de test

| Outil | Rôle |
|------|------|
| **Vitest** | Le lanceur de tests. Il trouve les fichiers de test, les exécute et indique s’ils réussissent ou échouent. Il lit le même `vite.config.js` que votre application. |
| **React Testing Library (RTL)** | Affiche les composants dans les tests et fournit des queries qui reproduisent la façon dont les utilisateurs trouvent les éléments. |
| **jsdom** | Un DOM qui vit en mémoire. Rien ne s’ouvre à l’écran, donc les tests s’exécutent vite. |
| **jest-dom** | Des matchers supplémentaires pour le DOM, comme `toBeInTheDocument()` et `toHaveValue()`. |
| **user-event** | Simule de façon réaliste la saisie, les clics et les interactions au clavier. |

## 3. Installer les outils

Un nouveau projet Vite ne contient aucun de ces outils. Installez-les dans le projet `react-practice` créé dans l’introduction du cours :

```bash
npm install --save-dev vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

Ajoutez ensuite une section `test` à `vite.config.js` :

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

- **`environment: "jsdom"`** donne aux tests un DOM dans lequel faire le rendu.
- **`globals: true`** permet à React Testing Library de trouver le `afterEach` de Vitest, et donc de retirer ce que chaque test a affiché. Sans cela, les éléments d’un test sont encore là dans le suivant, et une query comme `getByRole("button")` en trouve plusieurs.
- **`setupFiles`** exécute un fichier avant les tests.

Créez `src/setupTests.js` avec une seule ligne. Elle ajoute les matchers de jest-dom, comme `toBeInTheDocument()` :

```js
import "@testing-library/jest-dom/vitest";
```

Enfin, ajoutez `"test": "vitest"` aux `scripts` de `package.json`. Désormais, `npm test` exécute tous les fichiers dont le nom se termine par `.test.jsx`, et les relance à chaque enregistrement. Appuyez sur `q` pour l’arrêter.

## 4. Anatomie d’un test : afficher, trouver, vérifier

Prenons un petit composant qui bascule entre la modification et l’affichage d’un pseudo :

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

Voici son test d’interface :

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

- **`describe` / `it` :** regroupent les tests liés et donnent un nom à chaque scénario.
- **`render` :** monte le composant dans `jsdom`.
- **`screen` :** donne accès aux fonctions qui cherchent les éléments affichés.
- **`expect` :** affirme ce qui doit être vrai.
- **`async` / `await` :** les interactions de l’utilisateur renvoient des promesses, alors attendez-les toujours avec `await`.
- **Un rendu neuf pour chaque test :** avec `globals: true`, RTL nettoie le DOM après chaque test, si bien que chaque test affiche sa propre instance, toute neuve.

## 5. Les queries : trouver des éléments

| Query | Comportement | À utiliser pour |
|-------|----------|------------|
| `getBy...` | Renvoie un élément ; **lève une erreur s’il est absent** | Les éléments qui doivent déjà être présents |
| `queryBy...` | Renvoie `null` s’il est absent | Vérifier qu’un élément est **absent** |
| `findBy...` | Renvoie une promesse et attend que l’élément apparaisse | L’interface asynchrone, comme des données qui arrivent après une requête |

> [!TIP]
> Préférez les queries `ByRole` avec un nom accessible, par exemple `getByRole("button", { name: "Save" })`. Elles reflètent la façon dont on navigue dans votre application, que l’on voie l’écran ou que l’on utilise un lecteur d’écran, et repèrent ainsi automatiquement les problèmes d’accessibilité. Gardez `getByTestId` en dernier recours.

**Où se produisent les échecs :** si quelqu’un renomme le bouton de `"Save"` en `"Submit"` alors que le test cherche toujours `getByRole("button", { name: "Save" })`, le test échoue dès la ligne de la query, avant d’atteindre `expect`.

## 6. Les matchers courants

| Matcher | À utiliser pour |
|---------|------------|
| `toBeInTheDocument()` | Vérifier qu’un élément existe dans le DOM |
| `toHaveTextContent("Save")` | Vérifier le texte visible dans un élément (comme un titre ou un bouton) |
| `toHaveValue("Ali")` | Vérifier la valeur d’un `input`, d’un `select` ou d’un `textarea` |
| `.textContent` avec `toMatch(/regex/i)` | Comparer du texte à une expression régulière (`i` ignore la casse) |

## 7. Simuler les actions de l’utilisateur

```jsx
const user = userEvent.setup();
await user.type(input, "Ali");
await user.click(button);
```

- Appelez `userEvent.setup()` au début du test, avant le rendu.
- Chaque méthode `user.*` renvoie une promesse : déclarez donc la fonction de test `async`, et attendez chaque action avec `await`.

## 8. Les snapshots

Un test de snapshot enregistre sur le disque le HTML affiché, puis compare les rendus suivants à ce résultat enregistré.

> [!WARNING]
> Utilisez les snapshots avec modération. Ils peuvent passer alors que l’interface était déjà cassée au moment où le snapshot a été enregistré (un **faux négatif**), et échouer pour des retouches sans conséquence, comme un signe de ponctuation ou une balise modifiée (un **faux positif**), ce qui finit par miner la confiance dans votre suite de tests.

## 9. Résumé

1. Les tests d’interface vérifient ce que les utilisateurs voient et font, pas les détails internes de l’implémentation.
2. Chaque test suit trois étapes : **afficher**, **trouver** et **vérifier**.
3. Préférez `getByRole` avec un nom ; utilisez `queryBy` pour vérifier une absence et `findBy` pour les éléments asynchrones.
4. Attendez toujours les interactions `userEvent` avec `await`, dans un test `async`.
5. Limitez les snapshots au strict minimum, au profit d’assertions ciblées sur le comportement.

## À vous de jouer

Écrivez un deuxième test `it(...)` dans `describe("Nickname", ...)`, qui vérifie l’état initial :

1. Affichez `<Nickname />`.
2. Vérifiez que le bouton `"Save"` est dans le document.
3. Utilisez `screen.queryByRole("button", { name: "Edit" })` avec `.not.toBeInTheDocument()` pour confirmer que le bouton `"Edit"` reste caché tant que l’utilisateur n’a pas enregistré.

Une fois que c’est fait, vérifiez ce que vous avez retenu avec le [quiz](../quizzes/quiz.md).
