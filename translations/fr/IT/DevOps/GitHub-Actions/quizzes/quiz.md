---
translationOf: 3f7c9f53c01a
title: Vérifiez vos acquis
description: Cinq questions sur les workflows, les jobs, le cache et la matrice.
---

## Question 1

Où GitHub cherche-t-il les workflows d’un dépôt ?

- [ ] Dans un fichier `workflow.yml` à la racine du dépôt
- [ ] Dans l’onglet **Actions**, où vous les saisissez
- [x] Dans des fichiers YAML du dossier `.github/workflows/`
- [ ] Dans la section `scripts` de `package.json`

Explanation: Chaque fichier `.yml` ou `.yaml` de `.github/workflows/` est un workflow. Comme ces fichiers vivent dans le dépôt, ils sont relus, versionnés et placés sur des branches comme le reste de votre code. L’onglet **Actions** ne fait qu’afficher les exécutions.

## Question 2

Lesquelles de ces affirmations sont vraies ?

- [x] Les étapes d’un job s’exécutent l’une après l’autre
- [x] Les jobs s’exécutent en même temps, sauf si l’un a besoin d’un autre (`needs`)
- [ ] Chaque étape s’exécute sur une machine virtuelle toute neuve
- [ ] Une même étape peut avoir à la fois `uses:` et `run:`

Explanation: Un runner tout neuf est démarré pour chaque **job**, pas pour chaque étape, donc les étapes d’un job partagent ses fichiers. Une étape exécute soit une action avec `uses:`, soit des commandes avec `run:`, jamais les deux.

## Question 3

Le workflow utilise `actions/setup-node` avec `cache: npm`. Qu’est-ce qui est restauré au début de l’exécution suivante ?

- [ ] Le dossier `node_modules`, pour qu’on puisse se passer de `npm ci`
- [x] Le cache de téléchargement de npm, pour que `npm ci` installe sans retélécharger les paquets
- [ ] Les résultats des tests de l’exécution précédente

Explanation: `setup-node` met en cache le dossier où npm garde les paquets téléchargés, avec une clé qui dépend d’une empreinte de `package-lock.json`. `npm ci` s’exécute toujours et construit `node_modules` à partir de zéro, mais à partir de fichiers déjà présents sur le runner.

## Question 4

Combien de jobs cette matrice lance-t-elle ?

```yaml
strategy:
  matrix:
    node-version: [24, 26]
    os: [ubuntu-latest, windows-latest]
```

- [ ] 2
- [x] 4
- [ ] 1, qui exécute chaque combinaison à tour de rôle

Explanation: Une matrice crée un job pour chaque combinaison de ses valeurs : deux versions sur deux systèmes donnent quatre jobs, qui tournent côte à côte.

## Question 5

Le job `test` a `needs: format`, et le job `format` échoue. Que devient `test` ?

- [ ] Il s’exécute quand même, puisque ses propres étapes n’ont pas échoué
- [ ] Il attend que quelqu’un relance `format`
- [x] Il est sauté

Explanation: `needs` signifie « seulement une fois que ce job a réussi ». Quand le job dont il dépend échoue, le job dépendant est sauté et l’exécution est marquée en échec. Relancer plus tard les jobs en échec relance les deux.
