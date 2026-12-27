---
translationOf: 013e7660490f
title: Vérifiez vos acquis
description: Cinq questions sur les composants, l’état, les effets et les tests.
---

## Question 1

Dans `<LikeButton likes="{likes}" />`, que reçoit `LikeButton` dans sa prop `likes` ?

- [ ] Le nombre actuel de likes
- [x] Le texte `{likes}`, accolades comprises
- [ ] Rien : React signale une erreur de syntaxe

Explanation: Les guillemets font d’une prop une chaîne de caractères, et les accolades en font une expression JavaScript. Entre guillemets, les accolades sont des caractères comme les autres : le bouton affiche donc `{likes}` au lieu d’un nombre. Pour transmettre la valeur, écrivez `likes={likes}`.

## Question 2

Une page affiche deux composants `<ApplauseButton />`. Vous cliquez trois fois sur le premier. Qu’affichent-ils ?

- [ ] Les deux affichent `Claps: 3`, parce que c’est le même composant
- [x] Le premier affiche `Claps: 3`, et le second `Claps: 0`
- [ ] Les deux affichent toujours `Claps: 0`, parce qu’un changement d’état demande de recharger la page

Explanation: Chaque composant affiché a son propre état, même quand les deux viennent de la même fonction. Pour que deux composants affichent la même valeur, faites remonter l’état jusqu’à leur parent commun et transmettez-le sous forme de prop.

## Question 3

Un effet démarre un minuteur avec `setInterval`, a `[]` comme dépendances et ne renvoie aucune fonction de nettoyage. En développement, dans `<StrictMode>`, que fait le minuteur ?

- [ ] Il compte une seconde par seconde, parce que `[]` n’exécute l’effet qu’une fois
- [x] Il compte deux secondes par seconde
- [ ] Il ne démarre pas, parce que `<StrictMode>` bloque les minuteurs

Explanation: En développement, `<StrictMode>` monte le composant, le démonte, puis le monte de nouveau. L’effet s’exécute deux fois, et comme rien n’arrête le premier minuteur, deux minuteurs mettent à jour le même état. Renvoyer `() => clearInterval(timerId)` depuis l’effet corrige le problème, en développement comme en production.

## Question 4

Lesquelles de ces actions ont leur place dans un `useEffect` ?

- [x] Mettre à jour `document.title` quand `eventTitle` change
- [x] Écouter l’événement `resize` de la fenêtre
- [ ] Calculer `totalCost` à partir de `ticketPrice` et de `ticketCount`
- [ ] Envoyer un formulaire quand l’utilisateur clique sur Register

Explanation: Un effet maintient un composant en phase avec quelque chose d’extérieur à React, comme l’onglet du navigateur ou la fenêtre. Une valeur que l’on peut calculer à partir des props ou de l’état se calcule pendant le rendu, et ce que fait l’utilisateur relève d’un gestionnaire d’événement.

## Question 5

Vous voulez vérifier que le bouton Edit n’est pas encore à l’écran. Quelle query passez-vous à `expect(...).not.toBeInTheDocument()` ?

- [ ] `screen.getByRole("button", { name: "Edit" })`
- [x] `screen.queryByRole("button", { name: "Edit" })`
- [ ] `screen.findByRole("button", { name: "Edit" })`

Explanation: `getByRole` lève une erreur quand rien ne correspond, donc le test échoue avant même que `expect` s’exécute. `findByRole` sert à attendre qu’un élément apparaisse : il renvoie une promesse, et non un élément, et cette promesse échoue si l’élément n’arrive jamais. `queryByRole` renvoie `null`, et `null` n’est pas dans le document.
