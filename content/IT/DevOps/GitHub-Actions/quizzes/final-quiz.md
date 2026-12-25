---
title: Final quiz
description: Secrets, permissions, publishing and deployments. Finish the lessons first.
type: quiz
order: 2
---

## Untrusted input

A step prints the title of an issue. Which version is safe, whatever the title contains?

- [ ] Wrap the expression in double quotes

  ```yaml
  - run: echo "${{ github.event.issue.title }}"
  ```

- [ ] Wrap the expression in single quotes

  ```yaml
  - run: echo '${{ github.event.issue.title }}'
  ```

- [x] Pass the title through an environment variable

  ```yaml
  - env:
      TITLE: ${{ github.event.issue.title }}
    run: echo "$TITLE"
  ```

Explanation: GitHub writes the value of `${{ }}` into the script before bash reads it, so the title becomes part of the code. Single quotes look safer, but a title that contains `'` simply closes them, as in `x'; whoami; echo '`. Only the environment variable keeps the script fixed and the title as data.

## Permissions of one job

The workflow sets `permissions: contents: read` at the top. One of its jobs sets `permissions: packages: write`. What can the token of that job do?

- [ ] Read the contents and write packages
- [x] Write packages; every other permission is `none`
- [ ] Everything, because a job can override the restrictions of its workflow

Explanation: A job's `permissions:` replaces the workflow's list instead of adding to it, and every permission that is not listed becomes `none`. That is why the image job of this course lists `contents: read` again.

## Pull requests from forks

You want to run the tests of every pull request, including those from forks. Which trigger should the workflow use?

- [x] `pull_request`
- [ ] `pull_request_target`, with `actions/checkout` pointed at the pull request
- [ ] `push`, because forks push to your repository

Explanation: For a pull request from a fork, `pull_request` runs its code without your secrets and with a read-only token, which is exactly what untrusted code should get. `pull_request_target` runs with your secrets and a token that can write, so running a fork's code under it hands both to a stranger.

## Which events publish

A workflow is triggered by `push` on `main` and on tags `v*`, and by `pull_request`. Its image job has `if: github.event_name == 'push'`. Which of these publish an image?

- [x] A push to `main`
- [x] Pushing the tag `v1.2.0`
- [ ] Opening a pull request that targets `main`
- [ ] A push to a branch called `feature`

Explanation: Pushes to `main` and of version tags both have the event name `push`, so the job runs. A pull request is a `pull_request` event and is skipped by the `if:`. A push to `feature` matches none of the triggers, so the workflow does not start at all.

## Keeping the report

A test fails, and you still want the step that uploads the test report to run. Which condition does that step need?

- [ ] None: every step of a job always runs
- [ ] `if: ${{ success() }}`
- [x] `if: ${{ !cancelled() }}`

Explanation: Without a condition, a step runs only if every step before it succeeded, which is what `success()` means as well. `!cancelled()` runs the step after a failure too, and only leaves it out when the run was cancelled.

## Approvals

The deploy job uses `environment: production`, which has required reviewers and a secret `DEPLOY_HOOK_URL`. Which of these are true?

- [x] The job waits until a reviewer approves it
- [x] The job can read `DEPLOY_HOOK_URL` only after the approval
- [ ] Every job of the workflow can read the environment's secrets
- [ ] A pull request that deletes `environment: production` from the job can still read `DEPLOY_HOOK_URL`

Explanation: The rules of an environment must pass before a job that uses it is sent to a runner, and its secrets are only given to that job. Deleting `environment:` does remove the approval, but also every secret of the environment.
