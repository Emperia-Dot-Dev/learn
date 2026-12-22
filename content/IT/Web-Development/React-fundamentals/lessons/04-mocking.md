---
title: "Mocking Callbacks and Components"
description: "Isolate component tests by spying on callback props with vi.fn() and stubbing child components with vi.mock()."
order: 4
duration: "35 minutes"
---

## 1. What is mocking?

**Mocking** replaces a real dependency—such as a callback function or a child component—with a lightweight fake so your test checks one behavior without relying on everything around it.

- **Mocking a callback:** a component receives a function like `onClick` from its parent. The test does not care what the parent's real handler does—only that the component **calls it at the right time**.
- **Mocking a child component:** in deep component trees, full renders can get noisy. Swapping a child for a minimal stub lets you test the parent in isolation. (In practice, testing components together is usually better, so reserve child mocks for when they genuinely simplify a test.)

## 2. Testing a callback: `CustomButton`

The component:

```jsx
// CustomButton.jsx

const CustomButton = ({ onClick }) => {
  return <button onClick={onClick}>Click me</button>;
};

export default CustomButton;
```

Its test suite:

```jsx
// CustomButton.test.jsx

import { vi, describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CustomButton from "./CustomButton";

describe("CustomButton", () => {
  it("renders a button with the text 'Click me'", () => {
    // Provide an empty callback since this test only checks the rendered button
    render(<CustomButton onClick={() => {}} />);

    const button = screen.getByRole("button", { name: "Click me" });
    expect(button).toBeInTheDocument();
  });

  it("calls the onClick function when clicked", async () => {
    // vi.fn() creates a spy that records every call
    const onClick = vi.fn();
    const user = userEvent.setup();

    render(<CustomButton onClick={onClick} />);

    const button = screen.getByRole("button", { name: "Click me" });
    await user.click(button);

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not call the onClick function before being clicked", () => {
    const onClick = vi.fn();

    render(<CustomButton onClick={onClick} />);

    expect(onClick).not.toHaveBeenCalled();
  });
});
```

**What these three tests verify:**
1. **Appearance:** the button renders with the expected accessible label.
2. **Behavior:** clicking invokes the callback it received.
3. **Restraint:** nothing fires unexpectedly on mount.

> [!TIP]
> Prefer `toHaveBeenCalledTimes(1)` over `toHaveBeenCalled()`. `toHaveBeenCalled()` passes for *any* count of 1 or more—so if a bug fired `onClick` on mount *and* on click (2 calls total), it would silently pass.

### Setup best practices

- **Create mocks inside each test** rather than sharing them in `beforeEach`. Each test stays self-contained and cannot leak call history into the next test.
- **Call `userEvent.setup()` before `render`.**
- **Keep `render` and `userEvent` inside the test body** (or a small helper function you call inside each test) rather than inside `beforeEach`.

## 3. Mocking child components

To test a parent component without running a complex child, replace the child module with a minimal stub using `vi.mock`:

```jsx
import { vi } from "vitest";

vi.mock("./Submission", () => ({
  // Replace the default export with a minimal component receiving the same props
  default: ({ submission }) => (
    <div data-testid="submission">{submission.id}</div>
  ),
}));
```

This renders just enough output for your parent test to verify that the right `submission` data was passed down.

## 4. Arrange, Act, Assert

Structure each test into three clear phases:

| Phase | Purpose | Example from Test 2 |
|-------|---------|---------------------|
| **Arrange** | Prepare mocks, user session, and rendered UI | `vi.fn()`, `userEvent.setup()`, `render(...)`, query the button |
| **Act** | Trigger the user interaction | `await user.click(button)` |
| **Assert** | Verify the outcome | `expect(onClick).toHaveBeenCalledTimes(1)` |

## 5. Quick summary

1. Mocking swaps a real dependency for a simple fake so a test focuses on one unit of behavior.
2. `vi.fn()` creates a mock function that tracks whether and how many times it was called.
3. Assert both that a callback fires when triggered and stays silent when it should not.
4. Use `toHaveBeenCalledTimes(n)` for exact call counts.
5. Define mocks inside individual tests and call `userEvent.setup()` before `render`.
6. Use `vi.mock()` sparingly to isolate a parent from a heavy child component.
7. Follow the **Arrange, Act, Assert** structure.

## Try it yourself

Update `CustomButton` to accept a `disabled` prop (`<button onClick={onClick} disabled={disabled}>`), then write a new test using `vi.fn()` and `userEvent` confirming that clicking a disabled `CustomButton` calls `onClick` **0 times**.
