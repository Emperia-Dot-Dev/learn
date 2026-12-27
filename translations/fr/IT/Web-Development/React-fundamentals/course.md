---
translationOf: bc6e1c295a84
title: Les bases de React
description: Construisez des interfaces interactives avec des composants, de l’état, des effets de bord, des tests, du routage côté client et des données chargées depuis une API.
tags:
  - React
  - JavaScript
  - Frontend
  - Web
duration: 4 heures
prerequisites:
  - Les bases de HTML et de CSS
  - "JavaScript moderne (ES6+) : fonctions fléchées, déstructuration, méthodes des tableaux, modules et promesses"
  - Node.js et npm installés sur votre machine
objectives:
  - Créer des composants d’interface réutilisables avec JSX, les props, les listes et les champs contrôlés
  - Gérer l’état d’un composant et le partager proprement en le faisant remonter
  - Synchroniser des composants avec des systèmes extérieurs grâce à useEffect et aux fonctions de nettoyage
  - Écrire des tests d’interface centrés sur l’utilisateur avec Vitest, React Testing Library et des mocks
  - Ajouter une navigation entre plusieurs pages, des layouts imbriqués et des routes dynamiques avec React Router
  - Charger des données distantes avec des états de chargement et d’erreur, des hooks personnalisés et des requêtes en parallèle
---

Garder une interface complexe en phase avec des données qui changent, c’est là que la manipulation directe du DOM commence à montrer ses limites. Un seul clic met à jour un compteur, change l’apparence d’un bouton, filtre une liste et masque un bandeau d’erreur, et il suffit d’oublier une seule de ces mises à jour pour que l’écran affiche des informations périmées.

React résout ce problème en faisant de l’interface une fonction de vos données. Vous découpez l’écran en petits composants, vous décrivez à quoi chacun doit ressembler pour un état donné, et React met à jour le DOM chaque fois que cet état change.

## Comment suivre ce cours

La première fois, lisez les leçons dans l’ordre. Chacune se concentre sur une seule idée essentielle, s’en tient à de courts extraits de code et se termine par un petit exercice à faire dans votre propre éditeur.

| Partie | Ce que vous allez faire |
|------|----------|
| Composants, JSX et état | Créer des composants, afficher des listes, gérer l’état avec `useState` et relier des champs contrôlés |
| Effets de bord et `useEffect` | Exécuter du code en dehors du cycle de rendu, maîtriser les tableaux de dépendances et nettoyer les minuteurs ou les abonnements |
| Tester des composants React | Afficher des composants dans un environnement de test et vérifier ce que l’utilisateur voit et ce sur quoi il clique |
| Mocker des callbacks et des composants | Isoler les tests avec de fausses fonctions (`vi.fn`) et des versions simplifiées des composants enfants (`vi.mock`) |
| Routage côté client avec React Router | Associer des URL à des vues, créer des layouts imbriqués, gérer les paramètres et tester les composants routés |
| Récupérer des données dans React | Charger les données d’une API en toute sécurité, avec des états de chargement et d’erreur, des hooks personnalisés réutilisables et des requêtes en parallèle |

## Vue d’ensemble

Chaque écran React suit la même boucle, toujours prévisible. React appelle vos fonctions de composant avec leurs props et leur état actuels, transforme le JSX qu’elles renvoient en mises à jour du DOM, puis attend. Quand l’utilisateur interagit avec la page, ou qu’un effet reçoit de nouvelles données, vous mettez à jour l’état, et React relance la boucle.

```mermaid
flowchart LR
  A[État et props] --> B[Fonction du composant]
  B --> C[Interface à l’écran]
  C --> D[Action de l’utilisateur ou effet]
  D -->|setState| A
```

> [!TIP]
> Avant de commencer, vérifiez que Node.js est prêt en lançant `node -v` dans votre terminal. Pour suivre le cours sur votre machine, créez un nouveau projet avec Vite :
>
> ```bash
> npm create vite@latest react-practice -- --template react
> cd react-practice
> npm install
> npm run dev
> ```
