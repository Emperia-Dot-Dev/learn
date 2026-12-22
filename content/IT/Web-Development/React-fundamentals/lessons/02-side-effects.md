---
title: "Side Effects and useEffect"
description: "Synchronize components with timers, browser APIs, and remote data using useEffect, dependency arrays, and cleanup functions."
order: 2
duration: "40 minutes"
---

## 1. Concepts

A **side effect** is anything a component does besides calculating and returning UI. Common examples include fetching data, starting a timer, subscribing to window events, or updating `document.title`.

**Render vs. re-render:**
- **Render:** React calls your component function to determine what the screen should show.
- **Re-render:** React calls the *same* function again because state or props changed.
- The component is not destroyed and recreated on a re-render. State keeps its value (`useState(0)` only uses `0` on the first render).
- Everything directly inside the function body runs again on every re-render.

## 2. Why effects cannot go in the component body

`setInterval` is a **browser** function. Each call registers a brand-new timer without checking whether one already exists.

```jsx
import { useState } from "react";

function Clock() {
  const [counter, setCounter] = useState(0);

  // BAD: runs on every render
  setInterval(() => setCounter((c) => c + 1), 1000);

  return <p>{counter} seconds</p>;
}
```

Here is the loop that causes:
1. Render 1 runs `setInterval`, creating timer A.
2. Timer A fires and calls `setCounter`, updating state.
3. The state change triggers Render 2, which runs `setInterval` again and creates timer B.
4. Timer A is still running. Now 2 timers exist, then 4, then 8, and so on.

| Time | Timers firing | New timers | Total after |
|------|---------------|------------|-------------|
| 0s   | 0             | 1          | 1           |
| 1s   | 1             | 1          | 2           |
| 2s   | 2             | 2          | 4           |
| 3s   | 4             | 4          | 8           |

## 3. `useEffect` syntax

`useEffect` lets you run side effects *after* React updates the screen, control *when* they re-run, and *clean up* after them:

```jsx
useEffect(
  () => {
    // 1. EFFECT: what to do (runs after render)

    return () => {
      // 3. CLEANUP: undo what the effect started
    };
  },
  [] // 2. DEPENDENCIES: when to run
);
```

## 4. The dependency array

```jsx
useEffect(() => { /* ... */ });         // after EVERY render
useEffect(() => { /* ... */ }, []);     // once, on mount
useEffect(() => { /* ... */ }, [a, b]); // on mount, then whenever a or b changes
```

- State controls whether the **component** re-renders.
- The dependency array controls whether the **effect** runs again.
- Put in `[]` every reactive value the effect **reads**, and follow your linter's warnings.

### Example: refetching when an ID changes

```jsx
useEffect(() => {
  fetch(`/api/users/${userId}`)
    .then((res) => res.json())
    .then((data) => setUser(data));
}, [userId]);
```

### Example: syncing the browser tab title

Suppose you are building a profile form and want the browser tab to reflect the typed name:

```jsx
useEffect(() => {
  document.title = info.name || "Profile Builder";
}, [info.name]);
```

- **On load:** the first render always runs the effect. `info.name` is `""`, so the title becomes `"Profile Builder"`.
- **While typing:** each keystroke changes `info.name`, so the effect runs again and updates the title.
- **With `[]` instead:** the effect would only run once, leaving the title stuck on `"Profile Builder"`.

### Example: fetching data on mount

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
      {members.map((m) => (
        <li key={m.id}>{m.name}</li>
      ))}
    </ul>
  );
}
```

- **`[]`** is empty because the fetch reads no changing value. If it read a prop like `year`, the array would be `[year]`.
- **Define `async` inside the effect.** The callback passed directly to `useEffect` cannot be `async` because an `async` function returns a Promise, whereas React expects either `undefined` or a cleanup function.
- **`useState([])`** gives the initial render (before data arrives) an empty array so `.map()` works safely.

**Order of execution:**
1. Render 1: `members` is `[]`, so the list renders empty.
2. After the screen updates, the effect runs and starts the fetch.
3. The response arrives and `setMembers(data)` updates state.
4. Render 2: `members` now holds the data, so the list displays.
5. React checks `[]`: nothing changed, so the effect does **not** run again.

## 5. The cleanup function

Whenever an effect **starts** something (a timer, an event listener, a subscription), the cleanup function **stops** it.

```jsx
import { useState, useEffect } from "react";

function Clock() {
  const [counter, setCounter] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setCounter((c) => c + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return <p>{counter} seconds</p>;
}
```

Cleanup runs at two points:
- Right before the effect runs again
- When the component unmounts (is removed from the screen)

> [!WARNING]
> In development, React's `<StrictMode>` intentionally mounts, unmounts, and remounts components to expose missing cleanups. Without `clearInterval(id)`, you will immediately see two timers running at once.

## 6. Comparing timer approaches

| Version | Result |
|---------|--------|
| `[]` + cleanup | 1 timer, created once. Best version. |
| `[counter]` + cleanup | 1 timer at a time, but destroyed and recreated every second. Works, wasteful. |
| `[counter]`, no cleanup | Timers pile up (4 after 2s, 8 after 3s). Counter runs away. |

Using the updater function `setCounter((c) => c + 1)` reads the latest count automatically, so `counter` does not need to be in the dependency array. Writing `setCounter(counter + 1)` would require `[counter]`.

## 7. Do I need an effect?

> [!TIP]
> Ask yourself: *"Am I synchronizing with something outside React?"* If yes, reach for `useEffect`. If no, you almost certainly do not need one.

```jsx
// Derived from state: calculate directly during render, no effect needed
const sum = number1 + number2;

// User interactions: handle in event props, not effects
<input onChange={handleInput} value={input} />
```

| It runs because... | Where it goes | Example |
|--------------------|---------------|---------|
| The user did something | An **event handler** | Clicking Save; sending a login `fetch` on submit |
| The component appeared, or a value changed | **`useEffect`** | Loading a list on page open; updating `document.title` as a name changes |

- **Need to reset state when an item changes?** Give the component a different `key` prop.
- **Need to share state between components?** Lift it up to their common parent.

## 8. Quick summary

1. A side effect is anything a component does besides returning UI.
2. Put side effects in `useEffect` so they do not re-run unintentionally on every render.
3. The dependency array controls **when** the effect runs; the cleanup function controls how to **undo** it.
4. Every time an effect starts something, ask what stops it.
5. Avoid `useEffect` for values you can compute during render or actions triggered by user events.

## Try it yourself

Take the `Clock` component from Section 5 and add a **Pause / Resume** button controlled by an `isRunning` boolean state:

1. Add `isRunning` to the effect's dependency array.
2. Only start `setInterval` when `isRunning` is `true`, and confirm the cleanup clears the timer when paused.
