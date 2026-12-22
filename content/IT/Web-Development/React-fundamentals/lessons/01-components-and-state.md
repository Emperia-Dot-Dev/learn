---
title: "Components, JSX, and State"
description: "Write reusable components with JSX, render dynamic lists, manage local state, and lift shared state up."
order: 1
duration: "30 minutes"
---

## What is JSX?

JSX is a syntax extension for JavaScript that lets you write HTML-like markup directly inside your JavaScript code. It looks like HTML, but it is JavaScript under the hood: tags like `<button>` or `<div>` compile into regular function calls that React uses to build the UI.

JSX lets you describe what a component should render, embed dynamic JavaScript expressions inside curly braces (`{}`), and compose components inside one another.

## Building basic components

A React component is a JavaScript function whose name starts with a capital letter and returns JSX.

### 1. A standalone component

`MyButton` is the simplest possible component—a function returning markup:

```jsx
function MyButton() {
  return <button>I'm a button</button>;
}
```

### 2. Nesting components

Components can render other components just like HTML tags:

```jsx
function MyApp() {
  return (
    <div>
      <h1>Welcome</h1>
      <MyButton />
    </div>
  );
}
```

### 3. Returning a single root element

A component must return one root element. When you do not want an extra wrapper `<div>` in the DOM, use a **fragment** (`<>...</>`):

```jsx
function AboutPage() {
  return (
    <>
      <h1>About</h1>
      <p>Hello there.</p>
    </>
  );
}
```

### 4. Embedding dynamic data

Use curly braces (`{}`) to display variables in text or pass them to attributes:

```jsx
function Profile({ user }) {
  return (
    <>
      <h1>{user.name}</h1>
      <img src={user.imageUrl} alt={user.name} />
    </>
  );
}
```

### 5. Conditional rendering

Because JSX lives inside JavaScript, you can choose what to render with a ternary operator (`? :`) or logical AND (`&&`):

```jsx
function Dashboard({ isLoggedIn }) {
  return isLoggedIn ? <AdminPanel /> : <LoginForm />;
}
```

### 6. Rendering lists with keys

Turn an array of data into an array of elements using `.map()`. Every item in a list needs a unique `key` prop so React can track additions, removals, and reorders:

```jsx
function ShoppingList({ products }) {
  const items = products.map((product) => (
    <li key={product.id}>{product.title}</li>
  ));

  return <ul>{items}</ul>;
}
```

> [!TIP]
> Use a stable unique identifier from your data (like `product.id`) for `key`. Avoid using the array index when items can be inserted, deleted, or reordered.

## Managing state with `useState`

Props pass data *into* a component from its parent. **State** is data a component remembers across renders. Calling `useState(initialValue)` returns a pair: the current value and a setter function to update it.

```jsx
import { useState } from "react";

function MyButton() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  );
}
```

Each rendered `<MyButton />` keeps its own independent `count`.

> [!WARNING]
> Never modify state directly (such as `count = count + 1` or `items.push(newItem)`). Always call the setter function (`setCount`, `setItems`) with a new value so React knows to re-render.

## Lifting state up

When two components need to stay in sync, move the state up to their closest common parent and pass the value and event handler down as props:

```jsx
import { useState } from "react";

function MyApp() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <div>
      <MyButton count={count} onClick={handleClick} />
      <MyButton count={count} onClick={handleClick} />
    </div>
  );
}

function MyButton({ count, onClick }) {
  return <button onClick={onClick}>Clicked {count} times</button>;
}
```

Now clicking either button updates both.

## Controlled inputs

In React, form fields are usually **controlled**: state holds the input's value, and `onChange` updates that state on every keystroke.

```jsx
import { useState } from "react";

function NameInput() {
  const [name, setName] = useState("");

  return (
    <>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Enter your name"
      />
      <p>Hello, {name || "stranger"}</p>
    </>
  );
}
```

Because React owns `name`, you can validate, format, or reset the field directly from state.

## Quick summary

1. Components are capitalized functions that return a single root JSX element (or a fragment).
2. Use `{}` to interpolate JavaScript values and `.map()` with a unique `key` to render lists.
3. Use `useState` for data that changes over time, and always update it through its setter.
4. Lift state up to a shared parent whenever sibling components need to stay in sync.
5. Wire form fields to state via `value` and `onChange` so React stays the single source of truth.

## Try it yourself

Extend the shared-counter `MyApp` example above:

1. Add a **Reset** button inside `MyApp` that sets `count` back to `0`.
2. Add a controlled `<input>` that lets the user pick the step size (for example, `1`, `2`, or `5`) and increment `count` by that step on each click.
