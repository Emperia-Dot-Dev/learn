---
title: Further reading
---

# Further reading

## Official documentation

- [GitHub Actions documentation](https://docs.github.com/actions): the reference for everything in this course.
- [Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax): every key that a workflow file accepts.
- [Events that trigger workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows): each event, with the values of `GITHUB_SHA` and `GITHUB_REF` it sets.
- [Contexts](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts): what you can read inside `${{ }}`, and where.
- [Working with the Container registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry): publishing, pulling and sharing images on `ghcr.io`.
- [Managing environments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments): reviewers, wait timers and deployment rules.

## Security

- [Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use): GitHub's own list of good practices for workflows.
- [Securely using pull_request_target](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target): when the trigger is safe, and how it goes wrong.
- [Preventing pwn requests](https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/) and [untrusted input](https://securitylab.github.com/resources/github-actions-untrusted-input/): two articles by the GitHub Security Lab, with real attacks explained.
- [Workflow dependency lockfiles](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles): pin every action, including the ones your actions use.

## Tools

- [actionlint](https://github.com/rhysd/actionlint): checks workflow files, expressions and inline scripts before you push.
- [docker/build-push-action](https://github.com/docker/build-push-action) and [docker/metadata-action](https://github.com/docker/metadata-action): every option for building, caching and tagging images.
- [Starter workflows](https://github.com/actions/starter-workflows): the templates that GitHub suggests for many languages, a good place to start a new workflow.
