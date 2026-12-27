---
title: Check your understanding
description: Five questions on components, state, effects and tests.
type: quiz
order: 1
---

## Question 1

In `<LikeButton likes="{likes}" />`, what does `LikeButton` receive as its `likes` prop?

- [ ] The current number of likes
- [x] The text `{likes}`, braces included
- [ ] Nothing: React reports a syntax error

Explanation: Quotes make a prop a string, and braces make it a JavaScript expression. Inside quotes, the braces are ordinary characters, so the button shows `{likes}` instead of a number. To pass the value, write `likes={likes}`.

## Question 2

A page renders two `<ApplauseButton />` components. You click the first one three times. What do they show?

- [ ] Both show `Claps: 3`, because they are the same component
- [x] The first shows `Claps: 3`, and the second `Claps: 0`
- [ ] Both still show `Claps: 0`, because state changes need a reload

Explanation: Each rendered component has its own state, even when both come from the same function. To make two components show the same value, lift the state up to their shared parent and pass it down as a prop.

## Question 3

An effect starts a timer with `setInterval`, has `[]` as its dependencies, and returns no cleanup function. In development, inside `<StrictMode>`, what does the timer do?

- [ ] It counts one second per second, because `[]` runs the effect only once
- [x] It counts two seconds per second
- [ ] It does not start, because `<StrictMode>` blocks timers

Explanation: In development, `<StrictMode>` mounts the component, unmounts it and mounts it again. The effect runs twice, and since nothing stops the first timer, two timers update the same state. Returning `() => clearInterval(timerId)` from the effect fixes it, in development and in production.

## Question 4

Which of these belong in a `useEffect`?

- [x] Updating `document.title` when `eventTitle` changes
- [x] Listening to the window's `resize` event
- [ ] Computing `totalCost` from `ticketPrice` and `ticketCount`
- [ ] Sending a form when the user clicks Register

Explanation: An effect keeps a component in step with something outside React, such as the browser tab or the window. A value you can compute from props or state is computed during render, and something the user does belongs in an event handler.

## Question 5

You want to check that the Edit button is not on the screen yet. Which query do you pass to `expect(...).not.toBeInTheDocument()`?

- [ ] `screen.getByRole("button", { name: "Edit" })`
- [x] `screen.queryByRole("button", { name: "Edit" })`
- [ ] `screen.findByRole("button", { name: "Edit" })`

Explanation: `getByRole` throws an error when nothing matches, so the test fails before `expect` runs. `findByRole` is for waiting until an element appears: it returns a promise, not an element, and the promise fails when the element never comes. `queryByRole` returns `null`, and `null` is not in the document.
