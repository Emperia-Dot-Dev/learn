---
title: "Fetching Data in React"
description: "Load remote API data with useEffect, handle loading and error states, extract custom hooks, and prevent request waterfalls."
order: 6
duration: "45 minutes"
---

## 1. The big picture

Real apps load data from a server or API rather than relying on hardcoded arrays. As covered in Lesson 2 (Side Effects and `useEffect`), fetching data is a **side effect** because it talks to a system outside React.

Most basic fetches in React follow the same three-part pattern:

1. **`useState`** to store the data, a loading flag, and any error.
2. **`useEffect`** with `[]` to run the request once when the component mounts.
3. **Conditional returns** to display loading feedback, an error message, or the loaded UI.

## 2. Plain JavaScript `fetch`

Before combining `fetch` with React, here is how it works in plain JavaScript:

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

`fetch` returns a **Promise** that resolves to a `Response` object. Calling `response.json()` parses the JSON body into JavaScript objects or arrays.

## 3. Fetching inside a React component

Put the request inside `useEffect` and store the parsed result in state:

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

Two rules to keep in mind:
- Calling `fetch` directly in the component body would start a new request on every render, and `setSpeakers` would trigger another render—causing an infinite request loop. `[]` runs the request once on mount.
- Always define the `async` function *inside* `useEffect`, not as the `useEffect` callback itself.

## 4. Handling errors

Servers go down, connections drop, and URLs return `404` or `500`. Save error messages in state so the user gets clear feedback instead of an empty list:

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
> `fetch` only rejects its Promise on network failures (such as going offline). HTTP `404` and `500` responses still resolve normally—so always check `if (!response.ok)` (which catches any status outside `200–299`) and throw an error yourself.

## 5. Adding a loading state

While the request is in progress, show a loading message instead of an empty list. Start `loading` at `true` and set it to `false` inside `finally` so it stops on both success and failure:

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

Check `loading` first, then `error`, and finally render the loaded UI.

> [!TIP]
> If a user leaves the page before a slow fetch finishes, you can cancel the request cleanly by creating an `AbortController`, passing `{ signal: controller.signal }` to `fetch`, and calling `controller.abort()` inside your `useEffect` cleanup function.

## 6. Extracting a custom hook

Moving the state and effect into a **custom hook** keeps components short and lets multiple components reuse the same fetch logic:

- A custom hook is a plain function that calls built-in React hooks (`useState`, `useEffect`, etc.).
- Its name **must start with `use`** followed by a capital letter (like `useSpeakers`) so React and ESLint can apply the Rules of Hooks.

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

## 7. Avoiding request waterfalls

Suppose `EventPage` fetches event details first and only renders its child `<SessionList />` after the event arrives. If `<SessionList />` then starts fetching sessions inside its own `useEffect`, the second request has to wait for the first one to finish. That sequential chain is a **request waterfall**, and it slows down the page.

```mermaid
flowchart TD
  subgraph Waterfall [Waterfall - Sequential and Slow]
    W1[EventPage renders] --> W2[Fetch event] --> W3[Event arrives] --> W4[SessionList renders] --> W5[Fetch sessions] --> W6[Sessions arrive]
  end

  subgraph Parallel [Lifted Up - Parallel and Faster]
    P1[EventPage renders] --> P2[Fetch event]
    P1 --> P3[Fetch sessions]
    P2 --> P4[Render EventPage and SessionList]
    P3 --> P4
  end
```

*Diagram as text:* In a waterfall, `EventPage` waits for event details before mounting `SessionList`, which then fetches sessions. Lifting both requests into `EventPage` starts them at the same time and passes `sessions` down as a prop.

> [!TIP]
> Lift independent fetches up to the shared parent so requests run in parallel with `Promise.all`, then pass the results down as props.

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

## 8. Data fetching libraries

As your app grows, libraries like **TanStack Query** and **SWR** handle caching, retries, deduplication, and background refreshes automatically. Learning plain `fetch` + `useEffect` first makes it much easier to understand what those tools are doing under the hood.

## 9. Cheat sheet

| Need | Pattern |
|------|---------|
| Store fetched data | `useState([])` or `useState(null)` |
| Send a request once on mount | `useEffect(() => { ... }, [])` |
| Catch HTTP 4xx / 5xx errors | `if (!response.ok) throw new Error(...)` |
| Save failure messages for display | `catch (err) { setError(err.message); }` |
| Stop loading on success or failure | `finally { setLoading(false); }` |
| Render the right view | `if (loading) ...`, then `if (error) ...`, then the data |
| Reuse fetch logic | Extract a custom hook named `useSomething` |
| Avoid request waterfalls | Run independent fetches in parallel in the parent with `Promise.all` |

**Common mistakes:**
- Calling `fetch` outside `useEffect` or omitting `[]`, causing an infinite request loop.
- Marking the `useEffect` callback itself `async` instead of defining an inner `async` function.
- Skipping `if (!response.ok)` checks, so an HTTP `404` or `500` response ends in a confusing JSON parse error, or is stored as if it were data.
- Naming a custom hook without the `use` prefix.

## Try it yourself

Generalize `useSpeakers` into a reusable `useFetch(url)` custom hook:

1. Accept `url` as a parameter and return `{ data, error, loading }`.
2. Add `url` to the `useEffect` dependency array, and reset `loading` to `true` and `error` to `null` whenever `url` changes.
3. Call `useFetch("/api/speakers")` inside `SpeakerList` and verify loading, error, and success states all work cleanly.

When you have finished, check what you have learned with the [final quiz](../quizzes/final-quiz.md).

Next: [further reading](../resources.md).
