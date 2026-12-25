---
title: Secrets and security
description: Store credentials safely, give the GITHUB_TOKEN only the access it needs, and keep untrusted text out of your shell scripts.
---

# Secrets and security

A workflow runs code on a machine that can read your secrets and, often, write to your repository. Anyone who can change what that code does gets the same power. This lesson covers the habits that keep it in the right hands.

## Secrets and variables

Some values must never be committed: passwords, API keys, a deploy address with a token in it. Store them under **Settings > Secrets and variables > Actions > New repository secret**. GitHub encrypts them, nobody can read them back from the page, and their values are replaced with `***` in the logs.

A secret only reaches a step that asks for it. Pass it through `env:`, and the command reads it like any other environment variable:

```yaml
      - name: Trigger a deploy
        env:
          DEPLOY_HOOK_URL: ${{ secrets.DEPLOY_HOOK_URL }}
        run: curl --fail --silent --show-error --request POST "$DEPLOY_HOOK_URL"
```

`--fail` makes curl exit with an error when the server answers with an error code, so that the step fails instead of passing quietly.

Settings that are not secret, such as the public address of your site, go in the **Variables** tab of the same page. They are passed the same way, as `${{ vars.APP_URL }}`, and appear in logs as they are.

A few rules follow from how this works:

- Never print a secret. Masking looks for the exact value, so a part of it or an encoded copy goes into the log in clear. For the same reason, store one value per secret rather than a block of JSON.
- Workflows started by a pull request from a fork receive no secrets, apart from a read-only `GITHUB_TOKEN`. A stranger cannot read them by changing the workflow in their pull request.
- Secret names cannot start with `GITHUB_`. That prefix is reserved.

## The GITHUB_TOKEN

Every job receives a token without asking, as `secrets.GITHUB_TOKEN`. It lets the job use the GitHub API for this repository only, and it expires when the job ends.

What the token may do depends on settings you may never have looked at. A new personal repository gives it read access to the contents and the packages only, but a repository or organisation can be set to give it write access to almost everything. Do not depend on either. State in the workflow what it needs:

```yaml title=".github/workflows/ci.yml" {8,9}
name: CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  # format and test, as before
```

As soon as you list one permission, every permission you did not list is set to `none`. A job that needs more declares its own `permissions:`, which then replaces the workflow's list for that job. Lesson 4 gives `packages: write` to the one job that publishes an image, and to no other. This is **least privilege**: if a step is ever compromised, the token it can steal opens as few doors as possible.

## Untrusted input and script injection

This step looks harmless. It prints the title of a pull request:

```yaml
      - run: echo "Checking ${{ github.event.pull_request.title }}"
```

GitHub replaces `${{ }}` with its value *before* bash sees the script, and the title is written by whoever opened the pull request. If the title is `Fix typo $(whoami)`, bash receives this:

```bash
echo "Checking Fix typo $(whoami)"
```

Bash runs `whoami`. An attacker would not stop at printing a user name: they would send your token or secrets to a server of their own. Pass untrusted values through an environment variable instead. The script then never changes, and bash treats the value as text:

```yaml
      - env:
          TITLE: ${{ github.event.pull_request.title }}
        run: echo "Checking $TITLE"
```

Treat anything a stranger can write as untrusted: titles and descriptions of issues and pull requests, comments, branch names, commit messages. actionlint catches the unsafe version:

```text
.github/workflows/title.yml:13:33: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. ...
```

## pull_request and pull_request_target

| | `pull_request` | `pull_request_target` |
| --- | --- | --- |
| Workflow file and code come from | The pull request's merge commit | The default branch of your repository |
| Secrets, for pull requests from forks | None | Yes |
| `GITHUB_TOKEN`, for forks | Read only | Can write |

`pull_request_target` exists for chores such as labelling pull requests from forks, which need a token that can write. It becomes dangerous the moment it checks out the pull request's code and runs it, even only to install dependencies. The stranger's code then runs with your secrets and a token that can write. Attacks of this kind are known as *pwn requests*. Since version 7, `actions/checkout` refuses to check out a fork's pull request under this trigger unless you set `allow-unsafe-pr-checkout: true`. Use `pull_request` for anything that builds or tests code.

## Pin the actions you use

`uses: actions/checkout@v7` follows a tag, and a tag can be moved. If someone takes over the repository of an action, they can point the tag at new code, and your next run executes it with your secrets. A commit cannot be changed, so pinning its full SHA closes that door:

```yaml
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

Git tells you which commit a tag points to:

```console
$ git ls-remote https://github.com/actions/checkout refs/tags/v7.0.1
3d3c42e5aac5ba805825da76410c181273ba90b1	refs/tags/v7.0.1
```

The comment keeps the version readable for people, and [Dependabot](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/keeping-your-actions-up-to-date-with-dependabot) can propose updates for pinned actions. This course writes tags to keep the examples short. In your own repositories, pin every action, and especially those of smaller publishers.

> [!NOTE]
> GitHub also offers [workflow dependency lockfiles](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles), which record the exact commit of every action your workflows use, including the actions those actions use in turn.

## Try it yourself

1. Add `permissions: contents: read` to your CI workflow and push. Do the jobs still pass? Why?
2. Create the variable `APP_URL` with the value `https://example.com`. In a workflow that you start with `workflow_dispatch`, pass it to a step through `env:` and run `curl --fail --silent --show-error "$APP_URL"`.
3. Put the unsafe `echo` step in a workflow and run actionlint. Fix it with `env:` and run actionlint again.

Next: [publishing an image](04-publishing-an-image.md).
