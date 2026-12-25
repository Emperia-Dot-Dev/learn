---
title: Testing every change
description: Run the formatting check and the tests on every push and pull request, on several Node.js versions, without downloading the dependencies each time.
---

# Testing every change

A workflow that says hello proves that the plumbing works. Now make it earn its place: every push to `main` and every pull request should prove that the code is formatted and that the tests pass.

## The project

You will test the greeting of the server from Docker Fundamentals, moved into a function of its own. Add these files to your repository:

```js title="greet.js"
export function greet(name = "world") {
  return `Hello, ${name}!`;
}
```

```js title="greet.test.js"
import { test } from "node:test";
import assert from "node:assert/strict";
import { greet } from "./greet.js";

test("greets someone by name, or the world", () => {
  assert.equal(greet("Amira"), "Hello, Amira!");
  assert.equal(greet(), "Hello, world!");
});
```

```json title="package.json"
{
  "name": "hello-server",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test",
    "format": "prettier --check ."
  },
  "devDependencies": {
    "prettier": "^3.10.3"
  }
}
```

`node --test` is the test runner built into Node.js, and [Prettier](https://prettier.io/) checks that every file, workflows included, is formatted the same way. Add a `.gitignore` that contains the line `node_modules`, and run both on your machine before you automate them. `npm install` also creates `package-lock.json`, which records the exact version of every dependency: commit it with the rest, because the workflow needs it.

```bash
npm install && npm test && npm run format
```

## The workflow

```yaml title=".github/workflows/ci.yml"
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  format:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run format

  test:
    needs: format
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [24, 26]
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ matrix.node-version }}
          cache: npm
      - run: npm ci
      - run: npm test
```

The triggers cover both ways that code reaches `main`. Pushes are limited to `main`, because a branch with an open pull request would otherwise be tested twice for every push.

`actions/setup-node` installs the Node.js version you ask for. The runner has one already, but GitHub chooses it, and an upgrade you did not plan should never be what turns your build red. `with:` passes inputs to an action, as arguments pass values to a function.

`npm ci` is the install command for machines. It installs exactly what the lock file says, into an empty `node_modules`, and stops with an error if `package.json` and the lock file disagree.

Jobs run at the same time unless one `needs` another. Here `test` waits for `format`, and is skipped if `format` fails: there is no point paying for minutes of tests when a check of a few seconds has already failed.

## Caching the dependencies

`cache: npm` makes `setup-node` save npm's download cache at the end of a job and restore it at the start of the next. The cache key includes a hash of `package-lock.json`, so changing a dependency starts a fresh cache. `node_modules` itself is not cached: `npm ci` still builds it, but from files on the runner instead of the network. Pull requests can restore the caches created on `main`, and GitHub deletes a cache that nobody has used for 7 days. Since anyone who can open a pull request can read them, never write a token or a password into a cached folder.

## One job, several versions

`strategy.matrix` runs the same job once for each value. With `node-version: [24, 26]` there are two test jobs, `test (24)` and `test (26)`, running side by side. `${{ matrix.node-version }}` is an **expression**: GitHub replaces it with the value for the current job before the step runs. Each extra key multiplies the jobs, so adding `os: [ubuntu-latest, windows-latest]` would make four.

By default a matrix **fails fast**: as soon as one of its jobs fails, GitHub cancels the others. That saves time, but hides whether the problem affects every version. Add `fail-fast: false` under `strategy` when you want every result.

## Make the checks required

A red cross does not stop anyone from merging. Open **Settings > Rules > Rulesets**, create a branch ruleset for `main`, turn on **Require status checks to pass**, and add `format`, `test (24)` and `test (26)`. A pull request can then only be merged once all three are green.

## Try it yourself

1. On a new branch, change the expected greeting in the test, open a pull request and watch the check fail. Fix it and push again.
2. Indent the `return` line of `greet.js` with four spaces instead of two. Which job fails, and what happens to the test jobs?
3. Add `22` to the matrix. How many test jobs run now, and do they all pass?

When you are done, check what you remember with the [quiz](../quizzes/quiz.md).

Next: [secrets and security](03-secrets-and-security.md).
