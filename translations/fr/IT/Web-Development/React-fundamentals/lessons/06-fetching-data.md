---
translationOf: 9339372e6d8a
title: Récupérer des données dans React
description: Chargez les données d’une API distante avec useEffect, gérez les états de chargement et d’erreur, extrayez des hooks personnalisés et évitez les cascades de requêtes.
duration: 45 minutes
---

## 1. Vue d’ensemble

Les vraies applications chargent leurs données depuis un serveur ou une API, au lieu de s’appuyer sur des tableaux écrits en dur. Comme on l’a vu dans la leçon 2 (Effets de bord et `useEffect`), récupérer des données est un **effet de bord**, parce que cela fait appel à un système extérieur à React.

La plupart des requêtes simples dans React suivent le même schéma, en trois parties :

1. **`useState`** pour stocker les données, un indicateur de chargement et l’éventuelle erreur.
2. **`useEffect`** avec `[]` pour lancer la requête une seule fois, au montage du composant.
3. **Des retours conditionnels** pour afficher un message de chargement, un message d’erreur ou l’interface chargée.

## 2. `fetch` en JavaScript pur

Avant d’associer `fetch` à React, voici comment il fonctionne en JavaScript pur :

```javascript
async function showSpeakers() {
  try {
    const response = await fetch("/api/speakers");
    const speakers = await response.json();
    console.log(speakers);
  } catch (err) {
    console.error("Failed to load speakers:", err);
  }
}

showSpeakers();
```

`fetch` renvoie une **promesse** qui se résout en un objet `Response`. Appeler `response.json()` transforme le corps JSON en objets ou en tableaux JavaScript.

## 3. Récupérer des données dans un composant React

Placez la requête dans `useEffect` et stockez le résultat dans l’état :

```jsx
import { useEffect, useState } from "react";

export function SpeakerList() {
  const [speakers, setSpeakers] = useState([]);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        console.error(err);
      }
    }

    loadSpeakers();
  }, []);

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

Deux règles à garder en tête :
- Appeler `fetch` directement dans le corps du composant lancerait une nouvelle requête à chaque rendu, et `setSpeakers` déclencherait un nouveau rendu : on obtiendrait une boucle de requêtes infinie. Avec `[]`, la requête n’est lancée qu’une fois, au montage.
- Définissez toujours la fonction `async` *à l’intérieur* de `useEffect`, au lieu d’en faire le callback de `useEffect` lui-même.

## 4. Gérer les erreurs

Les serveurs tombent en panne, les connexions se coupent, et des URL renvoient `404` ou `500`. Enregistrez les messages d’erreur dans l’état, pour que l’utilisateur reçoive un retour clair au lieu d’une liste vide :

```jsx
import { useEffect, useState } from "react";

export function SpeakerList() {
  const [speakers, setSpeakers] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadSpeakers();
  }, []);

  if (error) {
    return <p role="alert">Could not load speakers: {error}</p>;
  }

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

> [!WARNING]
> `fetch` ne rejette sa promesse qu’en cas d’échec réseau (par exemple quand on est hors ligne). Les réponses HTTP `404` et `500` sont résolues normalement : vérifiez donc toujours `if (!response.ok)` (qui détecte tout statut en dehors de `200–299`) et levez vous-même une erreur.

## 5. Ajouter un état de chargement

Pendant que la requête est en cours, affichez un message de chargement plutôt qu’une liste vide. Initialisez `loading` à `true` et passez-le à `false` dans `finally`, pour que le chargement s’arrête en cas de succès comme d’échec :

```jsx
import { useEffect, useState } from "react";

export function SpeakerList() {
  const [speakers, setSpeakers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSpeakers();
  }, []);

  if (loading) return <p>Loading speakers...</p>;
  if (error) return <p role="alert">Could not load speakers: {error}</p>;

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

Vérifiez d’abord `loading`, puis `error`, et affichez enfin l’interface chargée.

> [!TIP]
> Si l’utilisateur quitte la page avant la fin d’une requête lente, vous pouvez l’annuler proprement : créez un `AbortController`, passez `{ signal: controller.signal }` à `fetch`, et appelez `controller.abort()` dans la fonction de nettoyage de votre `useEffect`.

## 6. Extraire un hook personnalisé

Déplacer l’état et l’effet dans un **hook personnalisé** garde les composants courts, et permet à plusieurs composants de réutiliser la même logique de récupération :

- Un hook personnalisé est une simple fonction qui appelle les hooks intégrés de React (`useState`, `useEffect`, etc.).
- Son nom **doit commencer par `use`** suivi d’une majuscule (comme `useSpeakers`), pour que React et ESLint puissent appliquer les règles des hooks.

```jsx
import { useEffect, useState } from "react";

function useSpeakers() {
  const [speakers, setSpeakers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSpeakers();
  }, []);

  return { speakers, error, loading };
}

export function SpeakerList() {
  const { speakers, error, loading } = useSpeakers();

  if (loading) return <p>Loading speakers...</p>;
  if (error) return <p role="alert">Could not load speakers: {error}</p>;

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

## 7. Éviter les cascades de requêtes

Supposons que `EventPage` récupère d’abord les détails de l’événement, et n’affiche son enfant `<SessionList />` qu’une fois l’événement arrivé. Si `<SessionList />` commence alors à récupérer les sessions dans son propre `useEffect`, la deuxième requête doit attendre la fin de la première. Cet enchaînement séquentiel s’appelle une **cascade de requêtes** (*request waterfall*), et il ralentit la page.

```mermaid
flowchart TD
  subgraph Waterfall [Cascade - séquentielle et lente]
    W1[Rendu de EventPage] --> W2[Requête de l’événement] --> W3[Arrivée de l’événement] --> W4[Rendu de SessionList] --> W5[Requête des sessions] --> W6[Arrivée des sessions]
  end

  subgraph Parallel [Requêtes remontées - en parallèle et plus rapide]
    P1[Rendu de EventPage] --> P2[Requête de l’événement]
    P1 --> P3[Requête des sessions]
    P2 --> P4[Rendu de EventPage et SessionList]
    P3 --> P4
  end
```

*Le diagramme en texte :* dans une cascade, `EventPage` attend les détails de l’événement avant de monter `SessionList`, qui récupère ensuite les sessions. En remontant les deux requêtes dans `EventPage`, on les lance en même temps, et `sessions` est transmis à l’enfant sous forme de prop.

> [!TIP]
> Remontez les requêtes indépendantes jusqu’au parent commun, pour qu’elles s’exécutent en parallèle avec `Promise.all`, puis transmettez les résultats sous forme de props.

```jsx
import { useEffect, useState } from "react";
import { SessionList } from "./SessionList";

export function EventPage({ eventId }) {
  const [eventData, setEventData] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadPage() {
      try {
        const [eventRes, sessionsRes] = await Promise.all([
          fetch(`/api/events/${eventId}`), fetch(`/api/events/${eventId}/sessions`),
        ]);

        if (!eventRes.ok || !sessionsRes.ok) {
          throw new Error("Could not load event data");
        }

        const [eventJson, sessionsJson] = await Promise.all([
          eventRes.json(),
          sessionsRes.json(),
        ]);

        if (active) {
          setEventData(eventJson);
          setSessions(sessionsJson);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      }
    }

    loadPage();
    return () => {
      active = false;
    };
  }, [eventId]);

  if (error) return <p role="alert">{error}</p>;
  if (!eventData) return <p>Loading event...</p>;

  return (
    <main>
      <h1>{eventData.title}</h1>
      <SessionList sessions={sessions} />
    </main>
  );
}
```

## 8. Les bibliothèques de récupération de données

Quand votre application grandit, des bibliothèques comme **TanStack Query** et **SWR** gèrent automatiquement le cache, les nouvelles tentatives, la déduplication et le rafraîchissement en arrière-plan. Commencer par `fetch` + `useEffect` vous aidera beaucoup à comprendre ce que font ces outils en coulisses.

## 9. Aide-mémoire

| Besoin | Solution |
|------|---------|
| Stocker les données récupérées | `useState([])` ou `useState(null)` |
| Envoyer une requête une seule fois, au montage | `useEffect(() => { ... }, [])` |
| Détecter les erreurs HTTP 4xx / 5xx | `if (!response.ok) throw new Error(...)` |
| Enregistrer les messages d’échec pour les afficher | `catch (err) { setError(err.message); }` |
| Arrêter le chargement en cas de succès ou d’échec | `finally { setLoading(false); }` |
| Afficher la bonne vue | `if (loading) ...`, puis `if (error) ...`, puis les données |
| Réutiliser la logique de récupération | Extraire un hook personnalisé nommé `useSomething` |
| Éviter les cascades de requêtes | Lancer les requêtes indépendantes en parallèle dans le parent, avec `Promise.all` |

**Erreurs fréquentes :**
- Appeler `fetch` en dehors de `useEffect`, ou oublier `[]`, ce qui provoque une boucle de requêtes infinie.
- Déclarer le callback de `useEffect` lui-même `async`, au lieu de définir une fonction `async` à l’intérieur.
- Omettre la vérification `if (!response.ok)`, si bien qu’une réponse HTTP `404` ou `500` se termine par une erreur d’analyse du JSON déroutante, ou est enregistrée comme s’il s’agissait des données.
- Donner à un hook personnalisé un nom qui ne commence pas par `use`.

## À vous de jouer

Généralisez `useSpeakers` en un hook personnalisé réutilisable, `useFetch(url)` :

1. Acceptez `url` en paramètre et renvoyez `{ data, error, loading }`.
2. Ajoutez `url` au tableau de dépendances de `useEffect`, et remettez `loading` à `true` et `error` à `null` chaque fois que `url` change.
3. Appelez `useFetch("/api/speakers")` dans `SpeakerList`, et vérifiez que les états de chargement, d’erreur et de succès fonctionnent tous correctement.

Une fois que c’est fait, vérifiez ce que vous avez appris avec le [quiz final](../quizzes/final-quiz.md).

Ensuite : [pour aller plus loin](../resources.md).
