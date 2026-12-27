---
title: Final quiz
description: Mocks, routes and fetching data. Finish the lessons first.
type: quiz
order: 2
---

## Counting calls

Why does lesson 4 check a callback with `toHaveBeenCalledTimes(1)` rather than `toHaveBeenCalled()`?

- [ ] `toHaveBeenCalled()` works only with mocks made in `beforeEach`
- [x] `toHaveBeenCalled()` also passes when one click calls the function twice
- [ ] `toHaveBeenCalledTimes(1)` also checks the arguments of the call

Explanation: `toHaveBeenCalled()` passes for any number of calls from one upwards, so a bug that runs `onConfirm` twice per click would go unnoticed. To check the arguments, use `toHaveBeenCalledWith(...)`.

## A named export

`SeatCounter` changes from `export default` to `export function SeatCounter`, and `EventSummary` now imports `{ SeatCounter }`. What must change in the test's `vi.mock("./SeatCounter", ...)`?

- [x] The factory must return `{ SeatCounter: ... }` instead of `{ default: ... }`
- [ ] Nothing, because `vi.mock` replaces every export of the file by itself
- [ ] The test must import `SeatCounter` as well

Explanation: With a factory, the mocked file exports exactly what the factory returns, and nothing else. The fake has to sit under the same name that `EventSummary` imports.

## A missing route

The routes are `{ path: "/", element: <Home />, errorElement: <ErrorPage /> }` and `{ path: "committee/:name", element: <Member /> }`. What does a visitor to `/committee` see?

- [ ] The `Member` page, with an empty name
- [ ] The home page
- [x] The error page

Explanation: `committee/:name` needs a value after `/committee/`, so plain `/committee` matches no route. React Router then shows the `errorElement` of the root route. To show something there, add a `"committee"` route.

## Link or a

Why do the lessons use `<Link to="/committee">` rather than `<a href="/committee">` for pages of the same app?

- [ ] An `<a>` cannot point to a route made with `createBrowserRouter`
- [x] An `<a>` loads the whole page again, which resets the state of every component
- [ ] An `<a>` always opens the page in a new tab

Explanation: An `<a>` does reach the route, but through a full page load: the browser downloads the page again, and React starts from scratch. `<Link>` changes the URL and swaps the components without reloading.

## A 404 from the API

The server answers `fetch("/api/speakers")` with a `404 Not Found`, and the code does not check `response.ok`. What happens?

- [ ] `fetch` rejects, and the `catch` block receives a "404" error
- [x] `fetch` resolves, and the code carries on to `response.json()` as if the request had worked
- [ ] React shows its own error page

Explanation: `fetch` rejects only when no answer arrives at all, for example when the network is down. A `404` or a `500` is still an answer. Without the check, the code tries to read the error page as JSON, which fails with a confusing parse error, or stores it as if it were the data.

## A waterfall

`EventPage` loads an event, and renders `<SessionList />` only once the event has arrived. `SessionList` then loads the sessions in its own effect. What is wrong, and how do you fix it?

- [ ] The two requests run at the same time and overwrite each other's state, so `SessionList` needs its own `loading` flag
- [x] The sessions request waits for the event request, so start both in `EventPage` with `Promise.all` and pass the sessions down as a prop
- [ ] `SessionList` renders before the event arrives and crashes, so wrap it in a `try` block

Explanation: The second request cannot start until the first has finished and `SessionList` has rendered, so the two waits add up. When the requests do not depend on each other, starting both in the parent makes the page wait only as long as the slower of the two.
