---
title: Working in a team
description: Share state safely, check every change automatically, and keep secrets out of the repository.
---

# Working in a team

On your own, the state file on your laptop is fine. In a team it is not: everyone would have a different copy, and two people applying at once would overwrite each other's work. This lesson moves the state to a shared place, and lets a pipeline check every change.

## Remote state and locking

A **backend** decides where the state is kept. The default, `local`, is the file you have used so far. Teams use a remote one: cloud storage on AWS, Azure or Google Cloud, HCP Terraform, or a PostgreSQL database, among others. A good backend also **locks** the state, so that while one person runs `apply`, everyone else waits.

You can try this with PostgreSQL in a container. Type a password for it, then start it:

```bash
read -rs PGPASSWORD
export PGPASSWORD
docker run --detach --name tf-state --env POSTGRES_PASSWORD="$PGPASSWORD" --publish 5432:5432 postgres:18-alpine
```

Add an empty `backend` block to the `terraform` block in `providers.tf`. The address comes from the `PG_CONN_STR` environment variable and the password from `PGPASSWORD`, so the code says nothing about where the state is or how to log in:

```terraform {2}
terraform {
  backend "pg" {}

  required_providers {
```

```bash
export PG_CONN_STR="postgres://postgres@localhost:5432/postgres?sslmode=disable"
terraform init -migrate-state
```

`init` finds your local state and asks `Do you want to copy existing state to the new backend?` Answer `yes`. From now on, every command reads and writes the state in the database. `sslmode=disable` is only acceptable for a database on your own machine; a shared one must use TLS.

The old `terraform.tfstate` is now empty, but `terraform.tfstate.backup` still holds a full copy, password included. Delete both files.

To see the lock, add a site to `terraform.tfvars`, run `terraform apply`, and leave it waiting at its question. In a second terminal, with the same environment variables, run `terraform plan`:

```text
Error: Error acquiring the state lock

Error message: Workspace is already locked: default
Lock Info:
  ID:        cbab608f-9189-8cbe-6089-b40f9592aee6
...
Terraform acquires a state lock to protect the state from being written
by multiple users at the same time.
```

If a crashed run leaves a lock behind, `terraform force-unlock` with the lock's ID releases it. Use it only when you are sure nobody is still running.

## Format and validate

`terraform fmt` rewrites your files in the standard style, so that reviews are about content, not spacing. `terraform validate` checks the code without contacting any API, and catches typos like this one:

```text
Error: Unsupported argument

  on main.tf line 15, in module "site":
  15:   prot  = each.value

An argument named "prot" is not expected here. Did you mean "port"?
```

## Plans in CI

Review the plan, then apply exactly what you reviewed. `-out` saves a plan to a file, and `apply` with that file neither asks again nor does anything else:

```bash
terraform plan -out=tfplan
terraform apply tfplan
```

If the state changed in between, Terraform refuses with `Saved plan is stale`. A plan file contains secrets, like the state, so add `tfplan` to `.gitignore`.

In a team, a pipeline checks every pull request, and reviewers read the plan next to the code. With GitHub Actions:

```yaml title=".github/workflows/terraform.yml"
name: Terraform

on:
  pull_request:

permissions:
  contents: read

jobs:
  plan:
    runs-on: ubuntu-latest
    env:
      PG_CONN_STR: ${{ secrets.PG_CONN_STR }}
      PGPASSWORD: ${{ secrets.PGPASSWORD }}
      TF_VAR_db_password: ${{ secrets.DB_PASSWORD }}
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3
      - run: terraform fmt -check -recursive
      - run: terraform init -input=false
      - run: terraform validate
      - run: terraform plan -input=false
```

`fmt -check` changes nothing; it fails if a file is not formatted. `-input=false` makes Terraform fail instead of waiting for an answer nobody can give. The values come from the repository's secrets, as a cloud provider's credentials would. Give the pipeline only the access it needs. Planning only *reads* the infrastructure, so the credentials used for pull requests can be read-only, and only the job that applies, after the merge, gets the right to change things.

## Keep secrets out of the code

Never write a password in a `.tf` file or a committed `.tfvars` file: Git keeps every old version, so deleting it later does not help. Pass secrets through `TF_VAR_` variables, the secrets of your CI, or a secret manager. And protect the state like the secrets it contains: only the people and pipelines that run Terraform should be able to read it.

## Try it yourself

1. Run `docker exec tf-state psql --username postgres --command 'select name from terraform_remote_state.states;'`. What is stored in the database?
2. Save a plan with `-out=tfplan`, apply a different change, then run `terraform apply tfplan`. What does Terraform say, and why is that safer?
3. Break the indentation of a file on purpose and run `terraform fmt -check`. Then run `terraform fmt` and look at the file again.

When you are done, run `terraform destroy`, then `docker rm --force --volumes tf-state`. Then check what you have learned with the [final quiz](../quizzes/final-quiz.md).
