---
title: "Components, JSX, and State"
description: "Write reusable components with JSX, render dynamic lists, manage local state, and lift shared state up."
order: 1
duration: "30 minutes"
---

## What is JSX?

JSX lets you write HTML-like markup directly inside JavaScript files. Under the hood, tags like `<button>` or `<h2>` compile into normal JavaScript function calls that tell React what to display on screen.

With JSX, you can describe your UI, drop JavaScript values inside curly braces (`{}`), and combine small components into larger pages.

## Building basic components

A React component is a JavaScript function whose name starts with a capital letter and returns JSX.

### 1. A standalone component

`JoinButton` is the simplest kind of component—a function that returns a button:

```jsx
function JoinButton() {
  return <button type="button">Join Event</button>;
}
```

### 2. Nesting components

You can place components inside other components just like regular HTML tags:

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

### 3. Returning a single root element

Every component must return one top-level element. When you do not want an extra wrapper `<div>` in the DOM, wrap siblings in a **fragment** (`<>...</>`):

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

### 4. Embedding dynamic data

Use curly braces (`{}`) to insert JavaScript variables into text or element attributes:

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

### 5. Conditional rendering

Because JSX is JavaScript, you can decide what to show using a ternary operator (`? :`) or logical AND (`&&`):

```jsx
function TicketArea({ isRegistered }) {
  return isRegistered ? <EventPass/> : <SignupForm/>;
}
```

### 6. Rendering lists with keys

Turn an array of data into JSX elements with `.map()`. Give every item a unique `key` prop so React can track changes accurately:

```jsx
function TopicList({ topics }) {
  const items = topics.map((topic) => (
    <li key={topic.id}>{topic.name}</li>
  ));

  return <ul>{items}</ul>;
}
```

> [!TIP]
> Use a stable ID from your data (like `topic.id`) for `key`. Avoid using the array index when items can be added, removed, or reordered.

## Managing state with `useState`

Props send data *into* a component from its parent. **State** is memory that belongs to the component itself and survives re-renders. Calling `useState(initialValue)` returns two things: the current value and a setter function to update it.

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

If you render two `<ApplauseButton />` components, each one tracks its own `claps` count separately.

> [!WARNING]
> Never mutate state directly (like `claps = claps + 1` or `topics.push(newTopic)`). Always call the setter function (`setClaps`, `setTopics`) with a new value so React knows to re-render.

## Lifting state up

When two sibling components need to display the same changing data, move the state up to their closest shared parent and pass both the value and the handler down as props:

```jsx
import { useState } from "react";

function EventFeedback() {
  const [likes, setLikes] = useState(0);

  function handleLike() {
    setLikes(likes + 1);
  }

  return (
    <section>
      <LikeButton likes="{likes}" onLike="{handleLike}"/>
      <LikeButton likes="{likes}" onLike="{handleLike}"/>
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

Because both buttons share the same state in `EventFeedback`, clicking either one updates both.

## Controlled inputs

In React, form inputs are normally **controlled**: state holds the current text, and `onChange` updates that state on every keystroke.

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

Because React controls `badgeName`, you can validate, format, or clear the field directly from state.

## Quick summary

1. Components are capitalized functions returning a single root JSX element (or a fragment).
2. Use `{}` for JavaScript expressions and `.map()` with a unique `key` for lists.
3. Use `useState` for values that change over time, updating them only through the setter function.
4. Lift state up to a shared parent when multiple components need to stay in sync.
5. Connect form inputs to state with `value` and `onChange` so React remains the single source of truth.

## Try it yourself

Extend the `EventFeedback` example above:

1. Add a **Reset** button inside `EventFeedback` that resets `likes` back to `0`.
2. Add a controlled `<input type="number">` that lets the user choose a step size (such as `1`, `2`, or `5`) and add `Number(step)` to `likes` on each click.
