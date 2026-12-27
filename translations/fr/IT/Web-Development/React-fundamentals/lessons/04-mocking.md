---
translationOf: 52a5d1dcc89d
title: Mocker des callbacks et des composants
description: Isolez les tests de composants en espionnant les props de callback avec vi.fn() et en remplaçant les composants enfants par des versions factices avec vi.mock().
duration: 35 minutes
---

## 1. Qu’est-ce que le mocking ?

Quand vous testez un composant React, vous voulez vérifier **un seul comportement** sans dépendre du reste de l’application. Le **mocking** remplace une vraie dépendance, comme une fonction de callback venue du parent ou un composant enfant lourd, par une version factice simple que votre test contrôle.

Il existe deux sortes de mocks courantes :

- **Mocker un callback (`vi.fn()`) :** un bouton reçoit une fonction `onConfirm` de son parent. Le test ne cherche pas à savoir si le parent enregistre sur un serveur ou ferme une fenêtre modale, seulement si un clic sur le bouton **appelle `onConfirm` au bon moment**.
- **Mocker un composant enfant (`vi.mock()`) :** si un composant affiche un widget enfant complexe (comme un graphique ou un plan des places en temps réel), remplacer cet enfant par un substitut minimal vous permet de tester le parent proprement, de façon isolée.

> [!NOTE]
> N’utilisez `vi.mock()` que lorsqu’un enfant vous gêne vraiment. Pour des composants petits et simples, afficher ensemble le vrai parent et le vrai enfant vous donne davantage confiance dans le résultat.

## 2. Tester un callback avec `vi.fn()`

Voici un bouton RSVP, qui sert à confirmer sa venue sur la page d’un événement. Il ne garde aucun état et se contente d’appeler `onConfirm` quand on clique dessus :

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

Le `vi.fn()` de Vitest crée une **fonction espion** qui, par défaut, ne fait rien mais enregistre chacun de ses appels :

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

**Ce que vérifient ces trois tests :**
1. **Le rendu :** le bouton apparaît avec le nom accessible attendu.
2. **Le comportement :** un clic appelle `onConfirm` une fois.
3. **Aucun appel accidentel :** monter le bouton seul ne déclenche pas `onConfirm` (ce qui repère des bugs comme `onClick={onConfirm()}` écrit par erreur).

> [!TIP]
> Préférez `toHaveBeenCalledTimes(1)` à `toHaveBeenCalled()`. `toHaveBeenCalled()` passe pour *n’importe quel* nombre d’appels, du moment qu’il y en a au moins un : un bug qui déclencherait `onConfirm` deux fois pour un seul clic passerait donc complètement inaperçu.

### Bonnes pratiques de mise en place

- **Créez un nouveau `vi.fn()` dans chaque test**, pour que les appels comptés dans un test ne débordent jamais sur un autre.
- **Appelez `userEvent.setup()` avant `render(...)`.**
- **Gardez `render` et `userEvent` dans chaque test** (ou dans une petite fonction utilitaire appelée dans chaque test) plutôt que dans `beforeEach`.

## 3. Mocker un composant enfant avec `vi.mock()`

Imaginons que `EventSummary` affiche un titre et transmette `seatsLeft` à un composant complexe, `SeatCounter` :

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

Vous pouvez remplacer `./SeatCounter` par une petite version factice, pour que le test vérifie seulement que `EventSummary` affiche son titre et transmet la bonne prop `seatsLeft` :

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

La factory du mock renvoie `{ default: ... }` parce que `SeatCounter` utilise un export par défaut. Si un enfant utilise un export nommé (`export function SeatCounter`), renvoyez plutôt `{ SeatCounter: ... }`.

## 4. Arrange, Act, Assert

Organisez chaque test en trois phases bien distinctes :

| Phase | Rôle | Exemple tiré du test 2 |
|-------|---------|---------------------|
| **Arrange** (préparer) | Mettre en place les mocks, la session utilisateur, l’interface affichée et la recherche des éléments | `vi.fn()`, `userEvent.setup()`, `render(...)`, `screen.getByRole(...)` |
| **Act** (agir) | Effectuer l’action de l’utilisateur | `await user.click(button)` |
| **Assert** (vérifier) | Contrôler le résultat | `expect(onConfirm).toHaveBeenCalledTimes(1)` |

## 5. Résumé

1. Le mocking remplace une vraie dépendance par une version factice simple, pour que les tests restent ciblés.
2. `vi.fn()` crée une fonction espion qui enregistre si elle a été appelée, et combien de fois.
3. Vérifiez à la fois qu’un callback est appelé lors d’une interaction et qu’il reste muet au montage.
4. Utilisez `toHaveBeenCalledTimes(n)` pour vérifier le nombre exact d’appels.
5. Créez les mocks et appelez `userEvent.setup()` dans chaque test, pour ne pas partager d’état entre les tests.
6. Utilisez `vi.mock()` avec modération pour isoler un parent d’un enfant complexe, en respectant la façon dont l’enfant est exporté.
7. Structurez chaque test selon le modèle **Arrange, Act, Assert**.

## À vous de jouer

Modifiez `RsvpButton` pour qu’il accepte une prop `disabled` (`<button type="button" onClick={onConfirm} disabled={disabled}>`), puis ajoutez un test qui utilise `vi.fn()` et `userEvent`, clique sur un `RsvpButton` désactivé et vérifie que :

1. Le bouton est désactivé (`expect(button).toBeDisabled()`).
2. `onConfirm` a été appelé **0 fois** (`expect(onConfirm).not.toHaveBeenCalled()`).
