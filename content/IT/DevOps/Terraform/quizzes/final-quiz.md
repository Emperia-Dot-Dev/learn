---
title: Final quiz
description: Versions, variables, copies, team state and saved plans. Finish the lessons first.
type: quiz
order: 2
---

## Version constraints

The code asks for the Docker provider with `version = "~> 4.7"`. Which versions can `terraform init` choose?

- [x] 4.7.0
- [x] 4.9.1
- [ ] 5.0.0
- [ ] 4.6.2

Explanation: `~> 4.7` accepts 4.7 and every later 4.x version. It excludes 5.0, because a new major version may change how the code behaves, and anything older than 4.7.

## Sensitive variables

A variable is declared with `sensitive = true`. Which statements are true?

- [x] The plan shows `(sensitive value)` instead of the value
- [x] An output that contains it must also be marked `sensitive = true`
- [ ] Its value is encrypted in the state

Explanation: `sensitive` only keeps the value off the screen. The state stores it in plain text, which is why the state has to be protected like a password.

## count and for_each

Three containers were created with `count = length(var.workers)` from the list `["anna", "bo", "chen"]`, each named after its entry. You remove `"anna"` from the list. What does the plan do?

- [ ] It destroys anna's container and leaves the others alone
- [x] It replaces the containers at `[0]` and `[1]`, and destroys the one at `[2]`
- [ ] Nothing, because the number of containers is not part of the plan

Explanation: With `count`, an address is a position in the list. Removing the first entry moves every other name up a place, so the containers at those positions get new names and are replaced. With `for_each` over named entries, only the removed one would be destroyed.

## Keeping a password out of the code

Which variable is right for a database password?

- [ ] A default value, so that nobody has to type it

  ```terraform
  variable "db_password" {
    type    = string
    default = "hunter2"
  }
  ```

- [x] No default, marked sensitive, and set with `TF_VAR_db_password`

  ```terraform
  variable "db_password" {
    type      = string
    sensitive = true
  }
  ```

Explanation: A default is part of the code, and Git keeps it in the history even after you delete it. Without a default, the value comes from the environment, or from the secrets of your CI, and never enters the repository.

## Remote state

Why does a team keep its state in a remote backend that supports locking?

- [x] Everyone works from the same, current state
- [x] Two people cannot write the state at the same time
- [ ] It makes the state safe to commit to Git
- [ ] It removes the secrets from the state

Explanation: A remote backend gives everyone one shared copy, and the lock makes a second run wait or fail with `Error acquiring the state lock`. The state still contains secrets, so access to the backend has to be restricted.

## Saved plans

A pipeline runs `terraform plan -out=tfplan`. Before anyone applies it, a colleague applies another change. Then you run `terraform apply tfplan`. What happens?

- [ ] Terraform applies the saved plan anyway
- [ ] Terraform makes a new plan and applies it without asking
- [x] Terraform refuses, because the saved plan is stale

Explanation: A saved plan is only valid for the state it was made from. If the state has changed since, Terraform stops with `Saved plan is stale`, and you make and review a new plan.
