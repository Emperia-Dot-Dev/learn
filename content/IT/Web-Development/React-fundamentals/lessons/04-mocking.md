---
title: "Mocking Callbacks and Components"
description: "Isolate component tests by spying on callback props with vi.fn() and stubbing child components with vi.mock()."
order: 4
duration: "35 minutes"
---

## 1. What is mocking?

When testing a React component, you want to check **one piece of behavior** without relying on the rest of the app. **Mocking** swaps a real dependency—such as a parent callback function or a heavy child component—for a simple fake controlled by your test.

There are two common kinds of mocks:

- **Mocking a callback (`vi.fn()`):** A button receives an `onConfirm` function from its parent. The test does not care whether the parent saves to a server or closes a modal—only that clicking the button **calls `onConfirm` at the right time**.
- **Mocking a child component (`vi.mock()`):** If a component renders a complex child widget (like a chart or live seat map), replacing that child with a minimal placeholder lets you test the parent cleanly in isolation.

> [!NOTE]
> Use `vi.mock()` only when a child genuinely gets in the way. For small, simple components, rendering the real parent and child together gives better confidence.

## 2. Testing a callback with `vi.fn()`

Here is an RSVP button for an event page. It keeps no state of its own—it simply calls `onConfirm` when clicked:

```jsx
// RsvpButton.jsx
export function RsvpButton({ onConfirm }) {
  return (
    <button type="button" onClick={onConfirm}>
      Confirm RSVP
    </button>
  );
}
```

Vitest's `vi.fn()` creates a **spy function** that does nothing by default while recording every call made to it:

```jsx
// RsvpButton.test.jsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RsvpButton } from "./RsvpButton";

describe("RsvpButton", () => {
  it("renders a button labeled 'Confirm RSVP'", () => {
    // Pass an empty function because this test only checks the rendered button
    render(<RsvpButton onConfirm="{()"> {}} />);

    const button = screen.getByRole("button", { name: "Confirm RSVP" });
    expect(button).toBeInTheDocument();
  });

  it("calls onConfirm once when clicked", async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();

    render(<RsvpButton onConfirm="{onConfirm}"/>);

    const button = screen.getByRole("button", { name: "Confirm RSVP" });
    await user.click(button);

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("does not call onConfirm before being clicked", () => {
    const onConfirm = vi.fn();

    render(<RsvpButton onConfirm="{onConfirm}"/>);

    expect(onConfirm).not.toHaveBeenCalled();
  });
});
```

**What these three tests verify:**
1. **Rendering:** The button appears with the expected accessible label.
2. **Behavior:** Clicking calls `onConfirm` once.
3. **No accidental calls:** Mounting the button alone does not fire `onConfirm` (catching bugs like accidentally writing `onClick={onConfirm()}`).

> [!TIP]
> Prefer `toHaveBeenCalledTimes(1)` over `toHaveBeenCalled()`. `toHaveBeenCalled()` passes for *any* count of 1 or more, so a bug that fired `onConfirm` twice on a single click would slip right past it.

### Setup best practices

- **Create a fresh `vi.fn()` inside each test** so call counts from one test never leak into another.
- **Call `userEvent.setup()` before `render(...)`.**
- **Keep `render` and `userEvent` inside each test** (or in a small helper called inside each test) rather than inside `beforeEach`.

## 3. Mocking a child component with `vi.mock()`

Suppose `EventSummary` shows a heading and passes `seatsLeft` down to a complex `SeatCounter` component:

```jsx
// EventSummary.jsx
import SeatCounter from "./SeatCounter";

export function EventSummary({ title, seatsLeft }) {
  return (
    <section>
      <h1>{title}</h1>
      <SeatCounter seatsLeft="{seatsLeft}"/>
    </section>
  );
}
```

You can swap `./SeatCounter` with a tiny fake so the test only checks that `EventSummary` renders its title and passes the right `seatsLeft` prop:

```jsx
// EventSummary.test.jsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { EventSummary } from "./EventSummary";

// Replace the default export with a minimal stand-in component
vi.mock("./SeatCounter", () => ({
  default: ({ seatsLeft }) => (
    <div data-testid="mock-seats">{seatsLeft} seats remaining</div>
  ),
}));

describe("EventSummary", () => {
  it("renders the event title and passes seatsLeft to SeatCounter", () => {
    render(<EventSummary seatsLeft="{12}" title="React Meetup"/>);

    expect(
      screen.getByRole("heading", { name: "React Meetup" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("mock-seats")).toHaveTextContent(
      "12 seats remaining"
    );
  });
});
```

The mock factory returns `{ default: ... }` because `SeatCounter` uses a default export. If a child uses a named export (`export function SeatCounter`), return `{ SeatCounter: ... }` instead.

## 4. Arrange, Act, Assert

Organize each test into three clear phases:

| Phase | Purpose | Example from Test 2 |
|-------|---------|---------------------|
| **Arrange** | Set up mocks, user session, rendered UI, and element queries | `vi.fn()`, `userEvent.setup()`, `render(...)`, `screen.getByRole(...)` |
| **Act** | Perform the user action | `await user.click(button)` |
| **Assert** | Check the result | `expect(onConfirm).toHaveBeenCalledTimes(1)` |

## 5. Quick summary

1. Mocking swaps a real dependency for a simple fake so tests stay focused.
2. `vi.fn()` creates a spy function that records whether and how many times it was called.
3. Verify both that a callback fires on interaction and stays silent on mount.
4. Use `toHaveBeenCalledTimes(n)` for exact call counts.
5. Create mocks and call `userEvent.setup()` inside each test to avoid shared state.
6. Use `vi.mock()` sparingly to isolate a parent from a complex child, matching the child's export style.
7. Structure every test around **Arrange, Act, Assert**.

## Try it yourself

Update `RsvpButton` to accept a `disabled` prop (`<button type="button" onClick={onConfirm} disabled={disabled}>`), then add a test using `vi.fn()` and `userEvent` confirming that clicking a disabled `RsvpButton`:

1. Marks the button as disabled (`expect(button).toBeDisabled()`).
2. Calls `onConfirm` **0 times** (`expect(onConfirm).not.toHaveBeenCalled()`).
