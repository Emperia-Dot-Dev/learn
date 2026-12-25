---
translationOf: b3cdf3ebdc30
title: Tester chaque modification
description: Lancez la vérification de la mise en forme et les tests à chaque push et à chaque pull request, sur plusieurs versions de Node.js, sans télécharger les dépendances à chaque fois.
---

# Tester chaque modification

Un workflow qui dit bonjour prouve que la tuyauterie fonctionne. Faites-lui maintenant mériter sa place : chaque push sur `main` et chaque pull request doivent prouver que le code est bien mis en forme et que les tests passent.

## Le projet

Vous allez tester le message d’accueil du serveur du cours Les bases de Docker, déplacé dans une fonction à part. Ajoutez ces fichiers à votre dépôt :

```js title="greet.js"
export function greet(name = "world") {
  return `Hello, ${name}!`;
}
```

```js title="greet.test.js"
import { test } from "node:test";
import assert from "node:assert/strict";
import { greet } from "./greet.js";

test("greets someone by name, or the world", () => {
  assert.equal(greet("Amira"), "Hello, Amira!");
  assert.equal(greet(), "Hello, world!");
});
```

```json title="package.json"
{
  "name": "hello-server",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test",
    "format": "prettier --check ."
  },
  "devDependencies": {
    "prettier": "^3.10.3"
  }
}
```

`node --test` est l’outil de test intégré à Node.js, et [Prettier](https://prettier.io/) vérifie que tous les fichiers, workflows compris, sont mis en forme de la même manière. Ajoutez un fichier `.gitignore` qui contient la ligne `node_modules`, et lancez les deux sur votre machine avant de les automatiser. `npm install` crée aussi `package-lock.json`, qui note la version exacte de chaque dépendance : incluez-le dans votre commit avec le reste, car le workflow en a besoin.

```bash
npm install && npm test && npm run format
```

## Le workflow

```yaml title=".github/workflows/ci.yml"
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  format:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run format

  test:
    needs: format
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [24, 26]
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ matrix.node-version }}
          cache: npm
      - run: npm ci
      - run: npm test
```

Les déclencheurs couvrent les deux façons dont le code arrive sur `main`. Les push sont limités à `main`, car sinon une branche qui a une pull request ouverte serait testée deux fois à chaque push.

`actions/setup-node` installe la version de Node.js que vous demandez. Le runner en a déjà une, mais c’est GitHub qui la choisit, et une mise à jour que vous n’avez pas prévue ne devrait jamais être ce qui fait passer votre build au rouge. `with:` transmet des paramètres à une action, comme des arguments transmettent des valeurs à une fonction.

`npm ci` est la commande d’installation faite pour les machines. Elle installe exactement ce qu’indique le fichier de verrouillage, dans un `node_modules` vide, et s’arrête avec une erreur si `package.json` et le fichier de verrouillage ne concordent pas.

Les jobs s’exécutent en même temps, sauf si l’un a besoin d’un autre (`needs`). Ici, `test` attend `format`, et il est sauté si `format` échoue : inutile de payer des minutes de tests quand une vérification de quelques secondes a déjà échoué.

## Mettre les dépendances en cache

`cache: npm` fait enregistrer par `setup-node` le cache de téléchargement de npm à la fin d’un job, et le fait restaurer au début du suivant. La clé du cache contient une empreinte de `package-lock.json`, donc modifier une dépendance fait repartir d’un cache neuf. `node_modules` lui-même n’est pas mis en cache : `npm ci` le construit toujours, mais à partir de fichiers présents sur le runner plutôt que depuis le réseau. Les pull requests peuvent restaurer les caches créés sur `main`, et GitHub supprime un cache que personne n’a utilisé depuis 7 jours. Comme toute personne qui peut ouvrir une pull request peut les lire, n’écrivez jamais de jeton ni de mot de passe dans un dossier mis en cache.

## Un job, plusieurs versions

`strategy.matrix` exécute le même job une fois pour chaque valeur. Avec `node-version: [24, 26]`, il y a deux jobs de test, `test (24)` et `test (26)`, qui tournent côte à côte. `${{ matrix.node-version }}` est une **expression** : GitHub la remplace par la valeur du job en cours avant que l’étape s’exécute. Chaque clé supplémentaire multiplie les jobs, donc ajouter `os: [ubuntu-latest, windows-latest]` en donnerait quatre.

Par défaut, une matrice **échoue vite** : dès que l’un de ses jobs échoue, GitHub annule les autres. On gagne du temps, mais on ne voit plus si le problème touche toutes les versions. Ajoutez `fail-fast: false` sous `strategy` quand vous voulez tous les résultats.

## Rendre les vérifications obligatoires

Une croix rouge n’empêche personne de fusionner. Ouvrez **Settings > Rules > Rulesets**, créez un ruleset de branche pour `main`, activez **Require status checks to pass**, et ajoutez `format`, `test (24)` et `test (26)`. Une pull request ne peut alors être fusionnée qu’une fois les trois au vert.

## À vous de jouer

1. Sur une nouvelle branche, changez le message attendu dans le test, ouvrez une pull request et regardez la vérification échouer. Corrigez, puis poussez de nouveau.
2. Indentez la ligne `return` de `greet.js` avec quatre espaces au lieu de deux. Quel job échoue, et que deviennent les jobs de test ?
3. Ajoutez `22` à la matrice. Combien de jobs de test s’exécutent maintenant, et passent-ils tous ?

Quand vous avez terminé, vérifiez ce que vous avez retenu avec le [quiz](../quizzes/quiz.md).

Ensuite : [secrets et sécurité](03-secrets-and-security.md).
