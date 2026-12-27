---
translationOf: 85b5766a2b3d
title: Effets de bord et useEffect
description: Synchronisez vos composants avec des minuteurs, des API du navigateur et des données distantes grâce à useEffect, aux tableaux de dépendances et aux fonctions de nettoyage.
duration: 40 minutes
---

## 1. Les notions

Un **effet de bord**, c’est tout ce qu’un composant fait en dehors de renvoyer de l’interface : appeler une API, démarrer un minuteur, écouter les événements de la fenêtre ou modifier `document.title`, par exemple.

**Rendu et nouveau rendu :**
- **Rendu :** React appelle votre fonction de composant pour déterminer ce qui doit apparaître à l’écran.
- **Nouveau rendu :** React appelle *cette même* fonction une nouvelle fois quand l’état ou les props changent.
- React conserve les valeurs de l’état d’un rendu à l’autre (`useState(0)` n’utilise `0` qu’au tout premier rendu).
- Tout le code écrit directement dans le corps du composant s’exécute de nouveau à chaque nouveau rendu.

## 2. Pourquoi un effet ne peut pas se trouver dans le corps du composant

Les fonctions du navigateur comme `setInterval` créent un tout nouveau minuteur à chaque appel : elles ne vérifient pas si un minuteur précédent tourne déjà.

```jsx
import { useState } from "react";

function TalkTimer() {
  const [elapsed, setElapsed] = useState(0);

  // BAD: starts a new timer on every re-render
  setInterval(() => setElapsed((prev) => prev + 1), 1000);

  return <p>Talk time: {elapsed}s</p>;
}
```

Voyons ce qui se passe, étape par étape :
1. Le rendu 1 appelle `setInterval` et démarre le minuteur A.
2. Le minuteur A se déclenche et appelle `setElapsed`, ce qui met à jour l’état.
3. Cette mise à jour déclenche le rendu 2, qui démarre le minuteur B alors que A tourne toujours.
4. Deux minuteurs se déclenchent désormais et en démarrent deux autres : leur nombre double sans fin.

| Temps | Minuteurs actifs | Nouveaux minuteurs | Total ensuite |
|------|----------------|--------------------|--------------------|
| 0 s   | 0              | 1                  | 1                  |
| 1 s   | 1              | 1                  | 2                  |
| 2 s   | 2              | 2                  | 4                  |
| 3 s   | 4              | 4                  | 8                  |

## 3. La syntaxe de `useEffect`

`useEffect` exécute les effets de bord *après* la mise à jour de l’écran par React, vous laisse choisir *quand* ils s’exécutent de nouveau, et vous donne un endroit où *nettoyer* ensuite :

```jsx
useEffect(
  () => {
    // 1. EFFECT: code to run after render

    return () => {
      // 3. CLEANUP: undo whatever the effect started
    };
  },
  [] // 2. DEPENDENCIES: values that trigger a re-run
);
```

## 4. Le tableau de dépendances

```jsx
useEffect(() => { /* ... */ });         // after EVERY render
useEffect(() => { /* ... */ }, []);     // once, when the component mounts
useEffect(() => { /* ... */ }, [a, b]); // on mount, and whenever a or b changes
```

- L’état décide quand le **composant** refait son rendu.
- Le tableau de dépendances décide quand l’**effet** s’exécute de nouveau.
- Mettez dans le tableau chaque valeur réactive (état ou prop) que votre effet lit.

### Exemple : recharger les données quand une route ou une prop change

```jsx
useEffect(() => {
  fetch(`/api/tracks/${trackId}`)
    .then((res) => res.json())
    .then((data) => setTrack(data));
}, [trackId]);
```

### Exemple : synchroniser le titre de l’onglet

Si vous voulez que l’onglet du navigateur affiche le nom de l’événement en cours de modification :

```jsx
useEffect(() => {
  document.title = eventTitle || "Event Dashboard";
}, [eventTitle]);
```

- **Premier rendu :** `eventTitle` vaut `""`, donc l’onglet affiche `"Event Dashboard"`.
- **Pendant la saisie :** chaque changement de `eventTitle` relance l’effet et met à jour le titre de l’onglet.
- **Si vous aviez mis `[]` à la place :** l’effet ne s’exécuterait qu’une fois, et le titre de l’onglet resterait bloqué sur `"Event Dashboard"`.

### Exemple : charger des données au montage

```jsx
import { useState, useEffect } from "react";

function Committee() {
  const [members, setMembers] = useState([]);

  useEffect(() => {
    async function loadMembers() {
      const res = await fetch("/api/committee");
      const data = await res.json();
      setMembers(data);
    }
    loadMembers();
  }, []);

  return (
    <ul>
      {members.map((member) => (
        <li key={member.id}>{member.name}</li>
      ))}
    </ul>
  );
}
```

- **`[]` est vide** parce que la requête ne dépend d’aucune prop ni d’aucune valeur d’état.
- **Définissez la fonction `async` à l’intérieur de l’effet.** N’écrivez pas `useEffect(async () => ...)` : une fonction `async` renvoie une promesse, alors que React attend soit `undefined`, soit une fonction de nettoyage.
- **Commencez avec `useState([])`**, pour que `.map()` affiche sans risque une liste vide avant l’arrivée des données.

**Voici ce qui se passe, dans l’ordre :**
1. Le rendu 1 affiche une `<ul>` vide, car `members` vaut `[]`.
2. Une fois l’écran dessiné, l’effet s’exécute et interroge `/api/committee`.
3. Quand la réponse arrive, `setMembers(data)` met à jour l’état.
4. Le rendu 2 affiche les membres récupérés.
5. Comme `[]` ne change jamais, l’effet ne s’exécute **pas** de nouveau.

## 5. La fonction de nettoyage

Chaque fois qu’un effet **démarre** quelque chose qui dure (un minuteur, un abonnement ou un écouteur d’événement), renvoyez une fonction de nettoyage pour l’**arrêter** :

```jsx
import { useState, useEffect } from "react";

function TalkTimer() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const timerId = setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, []);

  return <p>Talk time: {elapsed}s</p>;
}
```

React exécute le nettoyage à deux moments :
- Juste avant de relancer l’effet.
- Quand le composant est démonté (quand il quitte l’écran).

> [!WARNING]
> En mode développement, le `<StrictMode>` de React monte, démonte puis remonte volontairement les composants une fois, pour repérer les nettoyages oubliés. Si vous oubliez `clearInterval(timerId)`, le minuteur ira deux fois plus vite dès le départ.

## 6. Comparer les façons de régler le minuteur

| Réglage | Comportement |
|-------|----------|
| `[]` + nettoyage | Un seul minuteur, créé une fois. C’est l’approche la plus propre. |
| `[elapsed]` + nettoyage | Un seul minuteur à la fois, détruit et recréé chaque seconde. Ça marche, mais c’est inutile. |
| `[elapsed]`, sans nettoyage | Les minuteurs s’accumulent très vite (4 après 2 s, 8 après 3 s). |

Passer une fonction à la fonction de mise à jour, comme dans `setElapsed((prev) => prev + 1)`, permet de lire automatiquement la valeur la plus récente : `elapsed` n’a donc pas besoin de figurer dans le tableau de dépendances.

## 7. Ai-je besoin d’un effet ?

> [!TIP]
> Demandez-vous : *« Est-ce que je synchronise le composant avec quelque chose d’extérieur à React ? »* Si oui, utilisez `useEffect`. Sinon, vous n’en avez sans doute pas besoin.

```jsx
// Derived from state: compute right during render
const totalCost = ticketPrice * ticketCount;

// User interaction: handle in an event handler
<input value={badgeName} onChange={(e) => setBadgeName(e.target.value)} />
```

| Déclencheur | Où le placer | Exemple |
|---------|------------------|---------|
| L’utilisateur a fait quelque chose | **Gestionnaire d’événement** | Un clic sur Register ; l’envoi d’un formulaire |
| Le composant a été monté, ou des données ont changé | **`useEffect`** | Charger `/api/committee` à l’ouverture de la page ; mettre à jour `document.title` quand `eventTitle` change |

- **Vous voulez réinitialiser l’état d’un composant quand un élément change ?** Passez-lui une nouvelle prop `key`.
- **Vous voulez que deux composants partagent un état ?** Faites remonter l’état jusqu’à leur parent commun.

## 8. Résumé

1. Un effet de bord, c’est tout travail que fait un composant en plus de renvoyer du JSX.
2. Placez les effets de bord dans `useEffect`, pour qu’ils ne s’exécutent pas de façon inattendue à chaque rendu.
3. Le tableau de dépendances fixe **quand** l’effet s’exécute ; la fonction de nettoyage se charge de **défaire** ce qu’il a lancé.
4. Chaque fois qu’un effet démarre un minuteur ou un écouteur, renvoyez une fonction de nettoyage qui l’arrête.
5. N’utilisez pas `useEffect` pour des valeurs que vous pouvez calculer pendant le rendu, ni pour des actions déclenchées par un clic de l’utilisateur.

## À vous de jouer

Ajoutez à `TalkTimer` un bouton **Pause / Resume** qui s’appuie sur un état booléen `isRunning` :

1. Ajoutez `isRunning` au tableau de dépendances de `useEffect`.
2. Ne démarrez `setInterval` que lorsque `isRunning` vaut `true`, et vérifiez que le nettoyage efface l’intervalle quand le minuteur se met en pause.
