---
title: "React Fundamentals"
description: "Build interactive user interfaces with components, state, side effects, tests, client-side routing, and API data fetching."
type: course
tags:
  - react
  - javascript
  - frontend
  - web
level: beginner
author: "Houssem Eddine Graja"
date: "2026-12-22"
duration: "4 hours"
prerequisites:
  - "HTML and CSS fundamentals"
  - "Modern JavaScript (ES6+): arrow functions, destructuring, array methods, modules, and promises"
  - "Node.js and npm installed locally"
objectives:
  - "Build reusable UI components using JSX, props, lists, and controlled inputs"
  - "Manage component state and share it cleanly by lifting state up"
  - "Synchronize components with external systems using useEffect and cleanup functions"
  - "Write user-focused UI tests with Vitest, React Testing Library, and mocks"
  - "Add multi-page navigation, nested layouts, and dynamic routes with React Router"
  - "Fetch remote data with loading and error states, custom hooks, and parallel requests"
---

Keeping a complex interface in sync with changing data is where plain DOM manipulation starts to break down. One click updates a counter, toggles a button, filters a list, and hides an error banner—and forgetting even one update leaves the screen out of date.

React solves this by turning the UI into a function of your data. You break the screen into small components, describe what each one should look like for a given state, and let React update the DOM whenever that state changes.

## How this course works

Read the lessons in order the first time. Each one focuses on a single core idea, keeps code snippets short, and ends with a small exercise to try in your own editor.

| Part | You will |
|------|----------|
| Components, JSX, and State | Build components, render lists, manage state with `useState`, and wire up controlled inputs |
| Side Effects and `useEffect` | Run code outside the render cycle, control dependency arrays, and clean up timers or subscriptions |
| Testing React Components | Render components in a test environment and verify what users see and click |
| Mocking Callbacks and Components | Isolate tests with fake functions (`vi.fn`) and lightweight child stubs (`vi.mock`) |
| Client-Side Routing with React Router | Map URLs to views, build nested layouts, handle parameters, and test routed components |
| Fetching Data in React | Load API data safely with loading and error states, reusable custom hooks, and parallel fetches |

## The big picture

Every React screen follows one predictable loop. React calls your component functions with their current props and state, turns the returned JSX into DOM updates, and waits. When the user interacts with the page—or an effect receives new data—you update state, and React runs the loop again.

```mermaid
flowchart LR
  A[State & Props] --> B[Component Function]
  B --> C[UI on Screen]
  C --> D[User Event or Effect]
  D -->|setState| A
```

> [!TIP]
> Check that Node.js is ready before you start by running `node -v` in your terminal. To follow along locally, scaffold a fresh project with Vite:
>
> ```bash
> npm create vite@latest react-practice -- --template react
> cd react-practice
> npm install
> npm run dev
> ```

