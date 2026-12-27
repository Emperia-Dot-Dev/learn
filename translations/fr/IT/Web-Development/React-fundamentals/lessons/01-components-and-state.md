---
translationOf: c31b59448c4a
title: Composants, JSX et état
description: Écrivez des composants réutilisables avec JSX, affichez des listes dynamiques, gérez l’état local et faites remonter l’état partagé.
duration: 30 minutes
---

## Qu’est-ce que JSX ?

JSX vous permet d’écrire un balisage proche du HTML directement dans des fichiers JavaScript. En coulisses, des balises comme `<button>` ou `<h2>` sont compilées en appels de fonctions JavaScript ordinaires, qui indiquent à React ce qu’il doit afficher à l’écran.

Avec JSX, vous pouvez décrire votre interface, y glisser des valeurs JavaScript entre accolades (`{}`) et assembler de petits composants pour former des pages plus grandes.

## Créer des composants simples

Un composant React est une fonction JavaScript dont le nom commence par une majuscule et qui renvoie du JSX.

### 1. Un composant autonome

`JoinButton` est le composant le plus simple qui soit, une fonction qui renvoie un bouton :

```jsx
function JoinButton() {
  return <button type="button">Join Event</button>;
}
```

### 2. Imbriquer des composants

Vous pouvez placer des composants dans d’autres composants, exactement comme des balises HTML ordinaires :

```jsx
function EventHeader() {
  return (
    <header>
      <h1>React Meetup</h1>
      <JoinButton/>
    </header>
  );
}
```

### 3. Renvoyer un seul élément racine

Chaque composant doit renvoyer un seul élément de premier niveau. Si vous ne voulez pas ajouter une `<div>` de plus dans le DOM, regroupez les éléments voisins dans un **fragment** (`<>...</>`) :

```jsx
function EventInfo() {
  return (
    <>
      <h2>Saturday Schedule</h2>
      <p>Doors open at 10:00 AM.</p>
    </>
  );
}
```

### 4. Insérer des données dynamiques

Utilisez les accolades (`{}`) pour insérer des variables JavaScript dans du texte ou dans les attributs d’un élément :

```jsx
function SpeakerCard({ speaker }) {
  return (
    <article>
      <h2>{speaker.name}</h2>
      <img src={speaker.photoUrl} alt={speaker.name} />
    </article>
  );
}
```

### 5. Rendu conditionnel

Comme JSX, c’est du JavaScript, vous pouvez choisir ce qu’il faut afficher avec un opérateur ternaire (`? :`) ou un ET logique (`&&`) :

```jsx
function TicketArea({ isRegistered }) {
  return isRegistered ? <EventPass/> : <SignupForm/>;
}
```

### 6. Afficher des listes avec des clés

Transformez un tableau de données en éléments JSX avec `.map()`. Donnez à chaque élément une prop `key` unique, pour que React puisse suivre précisément les changements :

```jsx
function TopicList({ topics }) {
  const items = topics.map((topic) => (
    <li key={topic.id}>{topic.name}</li>
  ));

  return <ul>{items}</ul>;
}
```

> [!TIP]
> Pour `key`, utilisez un identifiant stable issu de vos données (comme `topic.id`). Évitez l’indice du tableau quand des éléments peuvent être ajoutés, supprimés ou réordonnés.

## Gérer l’état avec `useState`

Les props font entrer des données *dans* un composant, depuis son parent. L’**état** est une mémoire qui appartient au composant lui-même et qui survit aux nouveaux rendus. Appeler `useState(initialValue)` renvoie deux choses : la valeur actuelle et une fonction de mise à jour pour la modifier.

```jsx
import { useState } from "react";

function ApplauseButton() {
  const [claps, setClaps] = useState(0);

  return (
    <button type="button" onClick={() => setClaps(claps + 1)}>
      Claps: {claps}
    </button>
  );
}
```

Si vous affichez deux composants `<ApplauseButton />`, chacun compte ses `claps` de son côté.

> [!WARNING]
> Ne modifiez jamais l’état directement (par exemple avec `claps = claps + 1` ou `topics.push(newTopic)`). Appelez toujours la fonction de mise à jour (`setClaps`, `setTopics`) avec une nouvelle valeur, pour que React sache qu’il doit refaire le rendu.

## Faire remonter l’état

Quand deux composants frères doivent afficher la même donnée, et que cette donnée change, remontez l’état jusqu’à leur parent commun le plus proche, puis transmettez-leur à la fois la valeur et le gestionnaire d’événement sous forme de props :

```jsx
import { useState } from "react";

function EventFeedback() {
  const [likes, setLikes] = useState(0);

  function handleLike() {
    setLikes(likes + 1);
  }

  return (
    <section>
      <LikeButton likes={likes} onLike={handleLike} />
      <LikeButton likes={likes} onLike={handleLike} />
    </section>
  );
}

function LikeButton({ likes, onLike }) {
  return (
    <button type="button" onClick={onLike}>
      Helpful ({likes})
    </button>
  );
}
```

Comme les deux boutons partagent le même état dans `EventFeedback`, un clic sur l’un ou l’autre met les deux à jour.

## Champs contrôlés

Dans React, les champs de formulaire sont en général **contrôlés** : l’état contient le texte actuel, et `onChange` met cet état à jour à chaque frappe.

```jsx
import { useState } from "react";

function BadgeInput() {
  const [badgeName, setBadgeName] = useState("");

  return (
    <>
      <input
        value={badgeName}
        onChange={(e) => setBadgeName(e.target.value)}
        placeholder="Type your badge name"
      />
      <p>Badge preview: {badgeName || "Guest"}</p>
    </>
  );
}
```

Comme c’est React qui contrôle `badgeName`, vous pouvez valider, mettre en forme ou vider le champ directement depuis l’état.

## Résumé

1. Les composants sont des fonctions dont le nom commence par une majuscule et qui renvoient un seul élément JSX racine (ou un fragment).
2. Utilisez `{}` pour les expressions JavaScript, et `.map()` avec une `key` unique pour les listes.
3. Utilisez `useState` pour les valeurs qui changent au fil du temps, et ne les modifiez qu’avec la fonction de mise à jour.
4. Faites remonter l’état jusqu’à un parent commun quand plusieurs composants doivent rester synchronisés.
5. Reliez les champs de formulaire à l’état avec `value` et `onChange`, pour que React reste la seule source de vérité.

## À vous de jouer

Complétez l’exemple `EventFeedback` ci-dessus :

1. Ajoutez dans `EventFeedback` un bouton **Reset** qui remet `likes` à `0`.
2. Ajoutez un champ contrôlé `<input type="number">` qui permet de choisir le pas (par exemple `1`, `2` ou `5`), et ajoutez `Number(step)` à `likes` à chaque clic.
