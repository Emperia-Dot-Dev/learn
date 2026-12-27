---
title: "Testing React Components"
description: "Write reliable UI tests with Vitest, React Testing Library, accessible queries, and user-event."
order: 3
duration: "35 minutes"
---

## 1. Why test the UI

Tests that only verify helper logic can stay green while the screen is broken—the wrong label appears, or clicking a button does nothing. UI tests check what a user actually **sees** and can **do**, catching regressions before they ship.

## 2. The testing toolkit

| Tool | Role |
|------|------|
| **Vitest** | The test runner. Finds test files, runs them, and reports pass or fail. It reads the same `vite.config.js` as your app. |
| **React Testing Library (RTL)** | Renders components in tests and provides queries that mirror how users find elements. |
| **jsdom** | An in-memory DOM environment. Nothing opens on screen, so tests run quickly. |
| **jest-dom** | Extra DOM matchers such as `toBeInTheDocument()` and `toHaveValue()`. |
| **user-event** | Simulates realistic typing, clicking, and keyboard interactions. |

## 3. Setting up the tools

A new Vite project includes none of these tools. Install them in the `react-practice` project from the course introduction:

```bash
npm install --save-dev vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

Then add a `test` section to `vite.config.js`:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.js",
  },
});
```

- **`environment: "jsdom"`** gives the tests a DOM to render into.
- **`globals: true`** lets React Testing Library find Vitest's `afterEach`, so it can remove what each test rendered. Without it, the elements of one test are still there in the next one, and a query such as `getByRole("button")` finds several.
- **`setupFiles`** runs a file before the tests.

Create `src/setupTests.js` with one line. It adds the jest-dom matchers, such as `toBeInTheDocument()`:

```js
import "@testing-library/jest-dom/vitest";
```

Finally, add `"test": "vitest"` to the `scripts` in `package.json`. Now `npm test` runs every file whose name ends in `.test.jsx`, and runs them again each time you save. Press `q` to stop it.

## 4. Anatomy of a test: render, find, check

Consider a small component that toggles between editing and viewing a nickname:

```jsx
import { useState } from "react";

function Nickname() {
  const [nickname, setNickname] = useState("");
  const [isEditing, setIsEditing] = useState(true);

  return isEditing ? (
    <>
      <input value={nickname} onChange={(e) => setNickname(e.target.value)} />
      <button onClick={() => setIsEditing(false)}>Save</button>
    </>
  ) : (
    <>
      <p>{nickname}</p>
      <button onClick={() => setIsEditing(true)}>Edit</button>
    </>
  );
}

export default Nickname;
```

Here is its UI test:

```jsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Nickname from "./Nickname";

describe("Nickname", () => {
  it("shows the saved nickname, then the input again on Edit", async () => {
    const user = userEvent.setup();
    render(<Nickname />);

    await user.type(screen.getByRole("textbox"), "Ali");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Ali")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("textbox")).toHaveValue("Ali");
  });
});
```

- **`describe` / `it`:** group related tests and name each scenario.
- **`render`:** mounts the component into `jsdom`.
- **`screen`:** exposes query helpers for finding rendered elements.
- **`expect`:** asserts what should be true.
- **`async` / `await`:** user interactions return promises, so always `await` them.
- **Fresh render per test:** with `globals: true`, RTL cleans up the DOM after every test, so each test renders its own fresh instance.

## 5. Queries: finding elements

| Query | Behavior | Use it for |
|-------|----------|------------|
| `getBy...` | Returns one element; **throws an error if missing** | Elements that should already be present |
| `queryBy...` | Returns `null` if missing | Asserting that an element is **absent** |
| `findBy...` | Returns a promise and waits for the element to appear | Async UI, such as data arriving after a fetch |

> [!TIP]
> Prefer `ByRole` queries with an accessible name—for example, `getByRole("button", { name: "Save" })`. It reflects how both sighted users and screen readers navigate your app, catching accessibility issues automatically. Save `getByTestId` as a last resort.

**Where failures happen:** if someone renames the button from `"Save"` to `"Submit"` while the test still queries `getByRole("button", { name: "Save" })`, the test fails right at the query line before reaching `expect`.

## 6. Common matchers

| Matcher | Use it for |
|---------|------------|
| `toBeInTheDocument()` | Verifying an element exists in the DOM |
| `toHaveTextContent("Save")` | Checking visible text inside an element (such as a heading or button) |
| `toHaveValue("Ali")` | Checking the value of an `input`, `select`, or `textarea` |
| `.textContent` with `toMatch(/regex/i)` | Matching text with a regular expression (`i` ignores case) |

## 7. Simulating user events

```jsx
const user = userEvent.setup();
await user.type(input, "Ali");
await user.click(button);
```

- Call `userEvent.setup()` at the start of the test before rendering.
- Every `user.*` method returns a promise, so mark the test function `async` and `await` each action.

## 8. Snapshots

A snapshot test saves rendered HTML to disk and compares future renders against that saved output.

> [!WARNING]
> Use snapshots sparingly. They can pass when the UI was already broken when the snapshot was saved (a **false negative**), and fail on harmless tweaks like punctuation or tag changes (a **false positive**), which erodes trust in your test suite.

## 9. Quick summary

1. UI tests verify what users see and do, not internal implementation details.
2. Every test follows three steps: **render**, **find**, and **check**.
3. Prefer `getByRole` with a name; use `queryBy` for absence and `findBy` for async elements.
4. Always `await` `userEvent` interactions inside an `async` test.
5. Keep snapshots minimal in favor of targeted behavioral assertions.

## Try it yourself

Write a second `it(...)` test inside `describe("Nickname", ...)` that verifies the initial state:

1. Render `<Nickname />`.
2. Assert that the `"Save"` button is in the document.
3. Use `screen.queryByRole("button", { name: "Edit" })` with `.not.toBeInTheDocument()` to confirm the `"Edit"` button is hidden until the user saves.

When you are done, check what you remember with the [quiz](../quizzes/quiz.md).
