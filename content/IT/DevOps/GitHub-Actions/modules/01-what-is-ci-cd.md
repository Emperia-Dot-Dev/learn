---
title: What CI/CD is
description: Why teams automate their checks, how a workflow is put together, and how to run your first one.
---

# What CI/CD is

**Continuous integration** (CI) means merging small changes often and checking every one of them automatically. A change that breaks the build is found within minutes, while its author still remembers it, rather than a week later on someone else's machine.

**Continuous delivery** (CD) goes one step further: every change that passes the checks is packaged and ready to release, so that releasing becomes a small, routine step. **Continuous deployment** removes that last step as well, and every passing change goes live on its own.

Both rest on the same idea. A machine does the repetitive work, the same way every time, and people review the result.

## The parts of a workflow

GitHub Actions reads **workflow** files from the `.github/workflows/` folder of your repository. Each one is a YAML file with three main parts:

| Key | What it says |
| --- | --- |
| `on` | Which **events** start the workflow: a push, a pull request, a schedule, a button |
| `jobs` | The work to do. Jobs run at the same time unless you say otherwise |
| `steps` | The commands of one job, run in order |

Every job gets its own **runner**, a fresh virtual machine that GitHub starts for that job and throws away afterwards. Nothing is left over from an earlier run, which is why the results can be trusted. It also means that two jobs share no files unless you pass them on.

A step does one of two things:

- `run:` executes shell commands on the runner, as you would in a terminal.
- `uses:` runs an **action**, a reusable piece of automation that someone has published. `actions/checkout`, for example, copies your repository onto the runner.

## Your first workflow

Create this file in your repository, commit it and push:

```yaml title=".github/workflows/hello.yml"
name: Hello

on:
  push:
  workflow_dispatch:

jobs:
  greet:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - name: List the files
        run: ls -la

      - name: Say hello
        run: |
          echo "Hello, $GITHUB_ACTOR."
          echo "This run was started by a $GITHUB_EVENT_NAME event on $GITHUB_REF_NAME."
```

Piece by piece:

- `on: push` starts the workflow on every push, to any branch or tag. `workflow_dispatch` adds a **Run workflow** button, so that you can also start it by hand.
- `greet` is the job's ID. You choose it, and it is how other parts of the file refer to the job.
- `runs-on: ubuntu-latest` asks for a Linux runner hosted by GitHub. GitHub moves `latest` to a newer Ubuntu release from time to time; name a version, such as `ubuntu-24.04`, when you need it fixed.
- `actions/checkout@v7` is an action and its version. `@v7` means the latest release of version 7. Without this step, the runner's working folder is empty.
- `name:` labels a step in the logs. Steps without one are labelled with their command.
- The `|` after `run:` starts a script of several lines. `GITHUB_ACTOR`, `GITHUB_EVENT_NAME` and `GITHUB_REF_NAME` are environment variables that GitHub sets in every job.

Each `run:` is executed by bash with `-e`, so the step stops at the first command that fails. A failed step fails its job, and the remaining steps are skipped.

## Where to see the result

Open the **Actions** tab of your repository. Your push created a **run** of the *Hello* workflow. Click it to see its jobs, click the `greet` job to see its steps, and click a step to unfold its log.

Back on the main page of the repository, a small icon appears next to the latest commit: a check mark when every job passed, a cross when one failed. When a job fails, open it and look for the step marked with a cross: its log ends with the error.

If you use the [GitHub CLI](https://cli.github.com/), the same list is one command away from your terminal:

```bash
gh run list --limit 5
```

## Check a workflow before you push it

A mistake in a workflow file only shows up after you push it, as a failed run. **actionlint** finds most of them on your own machine. Run it from its official image at the root of your repository:

```bash
docker run --rm --volume "$PWD:/repo" --workdir /repo rhysd/actionlint:latest -color
```

No output means no problems. Write `step:` instead of `steps:` and it tells you exactly where:

```text
.github/workflows/hello.yml:8:3: "steps" section is missing in job "greet" [syntax-check]
  |
8 |   greet:
  |   ^~~~~~
.github/workflows/hello.yml:10:5: unexpected key "step" for "job" section. expected one of "concurrency", "container", ... [syntax-check]
```

## Try it yourself

1. Add a line to the `Say hello` step that prints the commit with `$GITHUB_SHA`. Push, and find the line in the log.
2. Add a step that runs `exit 1` before `Say hello`. What happens to the steps after it, and what does the commit show?
3. Remove the `actions/checkout` step and push again. What does `ls -la` print now, and why?

Next: [testing every push and pull request](02-testing-every-change.md).
