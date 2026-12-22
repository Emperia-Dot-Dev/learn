---
title: "Fetching Data in React"
description: "Load remote API data with useEffect, handle loading and error states, extract custom hooks, and prevent request waterfalls."
order: 6
duration: "45 minutes"
---

## 1. The big picture

Real applications fetch data from a server or API rather than relying solely on hardcoded arrays. As covered in Lesson 2 (Side Effects and `useEffect`), fetching data is a **side effect** because it communicates with a system outside React.

Every basic fetch in React follows the same three-part recipe:

1. **`useState`** to track the data, loading status, and any error.
2. **`useEffect`** with `[]` to trigger the request once when the component mounts.
3. **Conditional returns** to render a loading indicator, an error message, or the loaded UI.

## 2. Plain JavaScript `fetch`

Before wrapping `fetch` in React, recall how it works in plain JavaScript:

```javascript
const image = document.querySelector("img");

fetch("/api/photos")
  .then((response) => response.json())
  .then((photos) => {
    image.src = photos[0].url;
  })
  .catch((error) => console.error(error));
```

`fetch` returns a **Promise**. Each `.then()` runs when the previous step finishes, and `.catch()` runs if an error is thrown along the chain.

## 3. Fetching inside a React component

```jsx
import { useEffect, useState } from "react";

const Image = () => {
  const [imageURL, setImageURL] = useState(null);

  useEffect(() => {
    fetch("/api/photos")
      .then((response) => response.json())
      .then((photos) => setImageURL(photos[0].url))
      .catch((error) => console.error(error));
  }, []);

  return (
    imageURL && (
      <>
        <h1>An image</h1>
        <img src={imageURL} alt="Fetched preview" />
      </>
    )
  );
};

export default Image;
```

Putting `fetch` directly in the component body would send a new request on every re-render, and each response's `setImageURL` call would trigger another re-render—creating an infinite request loop. Passing `[]` runs the request once on mount.

## 4. Handling errors

Networks fail: servers go down, connections drop, and endpoints return 404 or 500 responses. Without error state, the user just sees a blank screen.

```jsx
import { useEffect, useState } from "react";

const Image = () => {
  const [imageURL, setImageURL] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/api/photos")
      .then((response) => {
        if (response.status >= 400) {
          throw new Error("Server error");
        }
        return response.json();
      })
      .then((photos) => setImageURL(photos[0].url))
      .catch((err) => setError(err));
  }, []);

  if (error) return <p>A network error was encountered.</p>;

  return (
    imageURL && (
      <>
        <h1>An image</h1>
        <img src={imageURL} alt="Fetched preview" />
      </>
    )
  );
};

export default Image;
```

> [!WARNING]
> `fetch` only rejects its promise on network-level failures (like being offline). An HTTP `404` or `500` still resolves normally—so always check `response.status >= 400` (or `!response.ok`) and throw an error yourself.

## 5. Adding a loading state

While the request is in flight, show feedback instead of an empty screen. Track `loading` (starting as `true`) and turn it off in `.finally()` so it resets whether the request succeeds or fails:

```jsx
import { useEffect, useState } from "react";

const Image = () => {
  const [imageURL, setImageURL] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/photos")
      .then((response) => {
        if (response.status >= 400) {
          throw new Error("Server error");
        }
        return response.json();
      })
      .then((photos) => setImageURL(photos[0].url))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>A network error was encountered.</p>;

  return (
    <>
      <h1>An image</h1>
      <img src={imageURL} alt="Fetched preview" />
    </>
  );
};

export default Image;
```

Check `loading` first, then `error`, and finally render the loaded UI.

## 6. Extracting a custom hook

Moving the fetch state and effect into a **custom hook** keeps components short and lets multiple components reuse the same logic.

- A custom hook is a plain JavaScript function that calls React hooks (`useState`, `useEffect`, etc.).
- Its name **must start with `use`** followed by a capital letter (for example, `useImageURL`) so React can enforce the Rules of Hooks.

```jsx
import { useState, useEffect } from "react";

const useImageURL = () => {
  const [imageURL, setImageURL] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/photos")
      .then((response) => {
        if (response.status >= 400) {
          throw new Error("Server error");
        }
        return response.json();
      })
      .then((photos) => setImageURL(photos[0].url))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  return { imageURL, error, loading };
};

const Image = () => {
  const { imageURL, error, loading } = useImageURL();

  if (loading) return <p>Loading...</p>;
  if (error) return <p>A network error was encountered.</p>;

  return (
    <>
      <h1>An image</h1>
      <img src={imageURL} alt="Fetched preview" />
    </>
  );
};

export default Image;
```

## 7. Avoiding request waterfalls

Suppose a `Profile` component fetches a user's avatar and only renders its child `<Bio />` once the avatar loads—and `<Bio />` then starts fetching the bio text. Because `<Bio />` does not mount until `Profile` finishes, the two requests run one after another in a slow **waterfall**.

```mermaid
flowchart TD
  subgraph Waterfall [Waterfall - Sequential & Slow]
    W1[Profile renders] --> W2[Fetch image] --> W3[Image arrives] --> W4[Bio renders] --> W5[Fetch bio] --> W6[Bio arrives]
  end

  subgraph Parallel [Lifted Up - Parallel & Faster]
    P1[Profile renders] --> P2[Fetch image]
    P1 --> P3[Fetch bio]
    P2 --> P4[Pass both into UI]
    P3 --> P4
  end
```

*Diagram as text:* In a waterfall, `Profile` fetches the image, waits for it, then renders `Bio` which fetches the text. Lifting both requests into `Profile` starts both fetches immediately and passes `bioText` down as a prop.

> [!TIP]
> Lift dependent fetches up to the parent component so independent requests start in parallel, then pass the resolved data down to child components as props.

```jsx
useEffect(() => {
  fetch("/api/image")
    .then((res) => res.json())
    .then((data) => setImageURL(data.url));

  fetch("/api/bio")
    .then((res) => res.json())
    .then((data) => setBioText(data.text));
}, []);

// In Profile's JSX:
// <Bio text={bioText} />
```

## 8. Data fetching libraries

Dedicated libraries such as **TanStack Query** or **SWR** automate caching, retries, deduplication, and background refreshes. Start with plain React `fetch` + `useEffect` first so you understand how loading, errors, and lifecycles behave before adding an abstraction.

## 9. Cheat sheet

| Need | Pattern |
|------|---------|
| Hold the fetched data | `useState(null)` |
| Send the request once on mount | `useEffect(() => { ... }, [])` |
| Catch HTTP 4xx / 5xx errors | `if (response.status >= 400) throw new Error(...)` |
| Store failures for display | `.catch((err) => setError(err))` |
| Stop loading on success or failure | `.finally(() => setLoading(false))` |
| Render the right view | `if (loading) ...`, then `if (error) ...`, then the data |
| Reuse fetch logic | Extract a custom hook named `useSomething` |
| Avoid waterfalls | Fetch in the parent in parallel and pass props down |

**Common mistakes:**
- Forgetting `[]` and triggering a fetch on every render.
- Skipping `response.status` checks so a 404 looks like a successful response.
- Checking `error` before `loading`, or omitting `loading` and flashing a blank page.
- Naming a custom hook without the `use` prefix.

## Try it yourself

Generalize `useImageURL` into a reusable `useFetch(url)` custom hook:

1. Accept `url` as a parameter and return `{ data, error, loading }`.
2. Add `url` to the `useEffect` dependency array and reset `loading` to `true` and `error` to `null` whenever `url` changes.
3. Call `useFetch("/api/photos")` inside `Image` and verify the component still handles loading, error, and success cleanly.
