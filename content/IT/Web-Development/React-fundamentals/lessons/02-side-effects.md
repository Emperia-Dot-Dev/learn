---
title: "Side Effects and useEffect"
description: "Synchronize components with timers, browser APIs, and remote data using useEffect, dependency arrays, and cleanup functions."
order: 2
duration: "40 minutes"
---

## 1. Concepts

A **side effect** is anything a component does outside of returning UI—such as calling an API, starting a timer, listening to window events, or changing `document.title`.

**Render vs. re-render:**
- **Render:** React calls your component function to figure out what should appear on screen.
- **Re-render:** React calls that *same* function again after state or props change.
- React keeps your state values across re-renders (`useState(0)` only uses `0` on the very first render).
- Any code written directly in the component body runs again on every re-render.

## 2. Why effects cannot sit in the component body

Browser functions like `setInterval` create a brand-new timer every time you call them—they do not check if an earlier timer is already running.

```jsx
import { useState } from "react";

function TalkTimer() {
  const [elapsed, setElapsed] = useState(0);

  // BAD: starts a new timer on every re-render
  setInterval(() => setElapsed((prev) => prev + 1), 1000);

  return <p>Talk time: {elapsed}s</p>;
}
```

Look at what happens step by step:
1. Render 1 calls `setInterval` and starts Timer A.
2. Timer A ticks and calls `setElapsed`, updating state.
3. State updates trigger Render 2, which starts Timer B while Timer A is still running.
4. Now two timers tick, starting two more timers, doubling out of control.

| Time | Running timers | New timers started | Total timers after |
|------|----------------|--------------------|--------------------|
| 0s   | 0              | 1                  | 1                  |
| 1s   | 1              | 1                  | 2                  |
| 2s   | 2              | 2                  | 4                  |
| 3s   | 4              | 4                  | 8                  |

## 3. `useEffect` syntax

`useEffect` runs side effects *after* React updates the screen, lets you decide *when* they re-run, and gives you a place to *clean up* afterward:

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

## 4. The dependency array

```jsx
useEffect(() => { /* ... */ });         // after EVERY render
useEffect(() => { /* ... */ }, []);     // once, when the component mounts
useEffect(() => { /* ... */ }, [a, b]); // on mount, and whenever a or b changes
```

- State decides when the **component** re-renders.
- The dependency array decides when the **effect** runs again.
- List every reactive value (state or prop) that your effect reads inside the array.

### Example: refetching when a route or prop changes

```jsx
useEffect(() => {
  fetch(`/api/tracks/${trackId}`)
    .then((res) => res.json())
    .then((data) => setTrack(data));
}, [trackId]);
```

### Example: syncing the browser tab title

If you want the browser tab to show the name of the event currently being edited:

```jsx
useEffect(() => {
  document.title = eventTitle || "Event Dashboard";
}, [eventTitle]);
```

- **First render:** `eventTitle` is `""`, so the tab displays `"Event Dashboard"`.
- **While typing:** each change to `eventTitle` re-runs the effect and updates the tab title.
- **If you used `[]` instead:** the effect would only run once, so the tab title would stay stuck on `"Event Dashboard"`.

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
      {members.map((member) => (
        <li key={member.id}>{member.name}</li>
      ))}
    </ul>
  );
}
```

- **`[]` is empty** because the fetch does not depend on any prop or state value.
- **Define the `async` function inside the effect.** Do not write `useEffect(async () => ...)` because an `async` function returns a Promise, while React expects either `undefined` or a cleanup function.
- **Start with `useState([])`** so `.map()` renders an empty list safely before data arrives.

**What happens in order:**
1. Render 1 draws an empty `<ul>` because `members` is `[]`.
2. After paint, the effect runs and fetches `/api/committee`.
3. When the response returns, `setMembers(data)` updates state.
4. Render 2 displays the fetched members.
5. Because `[]` never changes, the effect does **not** run again.

## 5. The cleanup function

Whenever an effect **starts** something ongoing (a timer, subscription, or event listener), return a cleanup function to **stop** it:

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

React runs cleanup at two moments:
- Just before re-running the effect.
- When the component unmounts (leaves the screen).

> [!WARNING]
> In development mode, React's `<StrictMode>` mounts, unmounts, and remounts components once on purpose to catch missing cleanups. If you forget `clearInterval(timerId)`, the timer will tick twice as fast right away.

## 6. Comparing timer setups

| Setup | Behavior |
|-------|----------|
| `[]` + cleanup | One timer created once. Cleanest approach. |
| `[elapsed]` + cleanup | One timer at a time, torn down and recreated every second. Works, but unnecessary. |
| `[elapsed]`, no cleanup | Timers stack up rapidly (4 after 2s, 8 after 3s). |

Using the updater callback `setElapsed((prev) => prev + 1)` reads the newest value automatically, so `elapsed` does not need to go in the dependency array.

## 7. Do I need an effect?

> [!TIP]
> Ask: *"Am I syncing with something outside React?"* If yes, use `useEffect`. If no, you probably do not need one.

```jsx
// Derived from state: compute right during render
const totalCost = ticketPrice * ticketCount;

// User interaction: handle in an event handler
<input value={badgeName} onChange={(e) => setBadgeName(e.target.value)} />
```

| Trigger | Where it belongs | Example |
|---------|------------------|---------|
| The user did something | **Event handler** | Clicking Register; sending a form submission |
| The component mounted, or data changed | **`useEffect`** | Loading `/api/committee` on load; updating `document.title` when `eventTitle` changes |

- **Want to reset a component's state when an item changes?** Pass a new `key` prop.
- **Want two components to share state?** Lift state up to their shared parent.

## 8. Quick summary

1. A side effect is any work a component does besides returning JSX.
2. Put side effects in `useEffect` so they do not run unexpectedly on every render.
3. The dependency array sets **when** the effect runs; the cleanup function handles **undoing** it.
4. Every time an effect starts a timer or listener, return a cleanup to stop it.
5. Do not use `useEffect` for values you can calculate during render or actions driven by user clicks.

## Try it yourself

Add a **Pause / Resume** button to `TalkTimer` using an `isRunning` boolean state:

1. Add `isRunning` to the `useEffect` dependency array.
2. Only start `setInterval` when `isRunning` is `true`, and verify the cleanup clears the interval when the timer pauses.
