---
translationOf: 4a686b77158e
title: Quiz final
description: Mocks, routes et récupération de données. Terminez d’abord les leçons.
---

## Compter les appels

Pourquoi la leçon 4 vérifie-t-elle un callback avec `toHaveBeenCalledTimes(1)` plutôt qu’avec `toHaveBeenCalled()` ?

- [ ] `toHaveBeenCalled()` ne fonctionne qu’avec des mocks créés dans `beforeEach`
- [x] `toHaveBeenCalled()` passe aussi quand un seul clic appelle la fonction deux fois
- [ ] `toHaveBeenCalledTimes(1)` vérifie aussi les arguments de l’appel

Explanation: `toHaveBeenCalled()` passe dès que la fonction a été appelée au moins une fois, quel que soit le nombre d’appels : un bug qui exécute `onConfirm` deux fois par clic passerait donc inaperçu. Pour vérifier les arguments, utilisez `toHaveBeenCalledWith(...)`.

## Un export nommé

`SeatCounter` passe de `export default` à `export function SeatCounter`, et `EventSummary` importe désormais `{ SeatCounter }`. Que faut-il changer dans le `vi.mock("./SeatCounter", ...)` du test ?

- [x] La factory doit renvoyer `{ SeatCounter: ... }` au lieu de `{ default: ... }`
- [ ] Rien, car `vi.mock` remplace de lui-même tous les exports du fichier
- [ ] Le test doit aussi importer `SeatCounter`

Explanation: Avec une factory, le fichier mocké exporte exactement ce que renvoie la factory, et rien d’autre. La version factice doit donc se trouver sous le nom même qu’importe `EventSummary`.

## Une route manquante

Les routes sont `{ path: "/", element: <Home />, errorElement: <ErrorPage /> }` et `{ path: "committee/:name", element: <Member /> }`. Que voit une personne qui visite `/committee` ?

- [ ] La page `Member`, avec un nom vide
- [ ] La page d’accueil
- [x] La page d’erreur

Explanation: `committee/:name` exige une valeur après `/committee/`, donc `/committee` tout court ne correspond à aucune route. React Router affiche alors l’`errorElement` de la route racine. Pour afficher quelque chose à cette adresse, ajoutez une route `"committee"`.

## Link ou a

Pourquoi les leçons utilisent-elles `<Link to="/committee">` plutôt que `<a href="/committee">` pour les pages d’une même application ?

- [ ] Un `<a>` ne peut pas pointer vers une route créée avec `createBrowserRouter`
- [x] Un `<a>` recharge toute la page, ce qui réinitialise l’état de tous les composants
- [ ] Un `<a>` ouvre toujours la page dans un nouvel onglet

Explanation: Un `<a>` mène bien à la route, mais en rechargeant complètement la page : le navigateur télécharge de nouveau la page, et React repart de zéro. `<Link>` change l’URL et remplace les composants sans rien recharger.

## Un 404 renvoyé par l’API

Le serveur répond à `fetch("/api/speakers")` par un `404 Not Found`, et le code ne vérifie pas `response.ok`. Que se passe-t-il ?

- [ ] `fetch` rejette sa promesse, et le bloc `catch` reçoit une erreur « 404 »
- [x] `fetch` se résout, et le code continue jusqu’à `response.json()` comme si la requête avait réussi
- [ ] React affiche sa propre page d’erreur

Explanation: `fetch` ne rejette sa promesse que lorsqu’aucune réponse n’arrive, par exemple quand le réseau est coupé. Un `404` ou un `500` reste une réponse. Sans la vérification, le code essaie de lire la page d’erreur comme du JSON, ce qui échoue avec une erreur d’analyse déroutante, ou bien il l’enregistre comme s’il s’agissait des données.

## Une cascade

`EventPage` charge un événement, et n’affiche `<SessionList />` qu’une fois l’événement arrivé. `SessionList` charge ensuite les sessions dans son propre effet. Qu’est-ce qui ne va pas, et comment le corriger ?

- [ ] Les deux requêtes s’exécutent en même temps et écrasent chacune l’état de l’autre : `SessionList` a donc besoin de son propre indicateur `loading`
- [x] La requête des sessions attend celle de l’événement : lancez donc les deux dans `EventPage` avec `Promise.all`, et transmettez les sessions sous forme de prop
- [ ] `SessionList` s’affiche avant l’arrivée de l’événement et plante : enveloppez-le donc dans un bloc `try`

Explanation: La deuxième requête ne peut pas commencer avant que la première soit terminée et que `SessionList` ait été affiché : les deux attentes s’additionnent. Quand les requêtes ne dépendent pas l’une de l’autre, les lancer toutes les deux dans le parent ne fait attendre la page que le temps de la plus lente.
