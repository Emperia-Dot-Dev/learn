---
title: Check your understanding
description: Five questions on workflows, jobs, caching and the matrix.
type: quiz
order: 1
---

## Question 1

Where does GitHub look for the workflows of a repository?

- [ ] In a `workflow.yml` file at the root of the repository
- [ ] In the **Actions** tab, where you type them in
- [x] In YAML files inside the `.github/workflows/` folder
- [ ] In the `scripts` section of `package.json`

Explanation: Every `.yml` or `.yaml` file in `.github/workflows/` is a workflow. Because the files live in the repository, they are reviewed, versioned and branched like the rest of your code. The **Actions** tab only shows the runs.

## Question 2

Which of these are true?

- [x] The steps of a job run one after the other
- [x] Jobs run at the same time unless one `needs` another
- [ ] Every step runs on a fresh virtual machine
- [ ] A single step can have both `uses:` and `run:`

Explanation: A fresh runner is started for each **job**, not each step, so the steps of a job share its files. A step either runs an action with `uses:` or runs commands with `run:`, never both.

## Question 3

The workflow uses `actions/setup-node` with `cache: npm`. What is restored at the start of the next run?

- [ ] The `node_modules` folder, so `npm ci` can be skipped
- [x] npm's download cache, so `npm ci` installs without downloading the packages again
- [ ] The results of the previous test run

Explanation: `setup-node` caches the folder where npm keeps downloaded packages, keyed by a hash of `package-lock.json`. `npm ci` still runs and builds `node_modules` from scratch, but from files that are already on the runner.

## Question 4

How many jobs does this matrix start?

```yaml
strategy:
  matrix:
    node-version: [24, 26]
    os: [ubuntu-latest, windows-latest]
```

- [ ] 2
- [x] 4
- [ ] 1, which runs every combination in turn

Explanation: A matrix creates one job for every combination of its values: two versions on two systems make four jobs, and they run side by side.

## Question 5

The `test` job has `needs: format`, and the `format` job fails. What happens to `test`?

- [ ] It runs anyway, since its own steps have not failed
- [ ] It waits until someone re-runs `format`
- [x] It is skipped

Explanation: `needs` means "only after this job has succeeded". When the job it needs fails, the dependent job is skipped and the run is marked as failed. Re-running the failed jobs later starts both again.
