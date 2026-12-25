---
title: Deploying a release
description: Keep the evidence of every run, never run two deployments at once, and put a human approval in front of production.
---

# Deploying a release

A published image is not yet a running application. In this last lesson, pushing a version tag deploys the image to production, one deployment at a time and only after someone has approved it. First, make sure that every run leaves evidence you can inspect.

## Keep the test reports

Files on a runner disappear with it. An **artifact** is a file that a job saves to the run, so that you can download it from the run's summary page. Replace the `npm test` step of the test job with these two steps:

```yaml title=".github/workflows/ci.yml"
      - name: Run the tests
        run: |
          node --test \
            --test-reporter=spec --test-reporter-destination=stdout \
            --test-reporter=junit --test-reporter-destination=junit.xml
      - name: Keep the test report
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v7
        with:
          name: test-report-node-${{ matrix.node-version }}
          path: junit.xml
          retention-days: 14
```

The first reporter prints to the log as before, and the second writes a JUnit XML file, a format that many tools can read. Artifact names must be unique within a run, so each matrix job adds its Node.js version to the name. GitHub keeps artifacts for 90 days unless you ask for less.

A step normally runs only if every step before it succeeded. The report matters most when a test has failed, so `!cancelled()` uploads it in every case except a cancelled run.

## One run at a time

Push twice in quick succession and two runs start side by side. On a pull request the older run is wasted, because its commit is already out of date. Two deployments at once are worse: they race, and the older one may finish last. Add this at the top level of `ci.yml`, next to `permissions:`:

```yaml title=".github/workflows/ci.yml"
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
```

Runs in the same **group** never run at the same time. The group here combines the workflow's name with the ref, so each pull request, branch and tag has its own. A new run waits until the current one has finished, and if a third arrives meanwhile, the waiting one is cancelled, since only the newest is worth running. On pull requests, `cancel-in-progress` stops the current run straight away. On `main` it stays `false`, so that no run is cut off halfway through publishing an image.

## Environments and approvals

An **environment** is a named deployment target with rules of its own. Under **Settings > Environments > New environment**, create one called `production`, then:

- Under **Required reviewers**, add yourself, or the people who may approve a deployment. One approval is enough.
- Under **Deployment branches and tags**, choose **Selected branches and tags** and add a tag rule for `v*`, so that nothing else can deploy here.
- Under **Environment secrets**, add `DEPLOY_HOOK_URL`, and delete it from the repository secrets if you created it in lesson 3. Only jobs that use the environment can read it, and only once its rules have passed.

> [!NOTE]
> On GitHub's Free, Pro and Team plans, required reviewers are only available for public repositories.

## The deploy job

Add this job after `image`:

```yaml title=".github/workflows/ci.yml"
  deploy:
    needs: image
    if: startsWith(github.ref, 'refs/tags/v')
    runs-on: ubuntu-latest
    environment: production
    concurrency: production
    steps:
      - name: Trigger the deploy
        env:
          DEPLOY_HOOK_URL: ${{ secrets.DEPLOY_HOOK_URL }}
        run: curl --fail --silent --show-error --request POST "$DEPLOY_HOOK_URL"
```

- The `if:` lets it run only for tags that start with `v`. A push to `main` publishes an image but deploys nothing.
- `environment: production` applies the rules of the environment. The job waits until a reviewer opens the run, clicks **Review deployments** and then **Approve and deploy**. The environment's secrets reach the job only after that.
- `concurrency: production` puts every deployment in one group, whatever the tag, so that two never overlap.
- Many hosting services give you a secret *deploy hook*: a URL that makes them pull the newest image and restart the application. If you have nowhere to deploy yet, replace the command with `echo "Deploying $GITHUB_REF_NAME"` while you practise.

## Ship a release

```bash
git tag v1.0.0
git push origin v1.0.0
```

The run tests the tagged commit, publishes the image as `1.0.0` and `latest`, then stops at the deploy job until someone approves it. The repository's **Deployments** page lists each one, so you can always see which version went out and when.

You can [download the complete workflow](../ci.yml) that this course has built, and compare it with yours.

## Try it yourself

1. Open a pull request and push to it twice within a few seconds. What happens to the first run?
2. Push the tag `v1.0.0` and approve the deployment. Which tags does the image have now?
3. Push a tag called `test-1`. Does the workflow run at all, and why?

Next: [the final quiz](../quizzes/final-quiz.md).
