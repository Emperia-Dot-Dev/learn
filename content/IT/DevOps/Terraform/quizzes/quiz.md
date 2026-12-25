---
title: Check your understanding
description: Five questions on the workflow, plans and state.
type: quiz
order: 1
---

## Running it twice

You run `terraform apply`, then run it again without changing the code. What happens the second time?

- [ ] Terraform creates a second copy of every resource
- [ ] It fails, because the resources already exist
- [x] It reports that there are no changes

Explanation: Terraform is declarative. It compares the code with what exists and only acts on the difference, so a second run has nothing to do. Failing because something already exists is what an imperative script, such as a `docker run` command, does.

## Reading a plan

A plan contains these lines. What will happen to the container?

```text
-/+ resource "docker_container" "web" {
      ~ ports {
          ~ external = 8080 -> 8081 # forces replacement
```

- [ ] It is updated in place, without an interruption
- [x] It is destroyed, and a new one is created
- [ ] Only its port changes, and it keeps its ID

Explanation: `-/+` means destroy, then create a replacement. The `~` on the inner line only marks which value changed, and `# forces replacement` says that this change cannot be made on the running container.

## References

The container is written with `image = docker_image.nginx.image_id`. What does this reference do?

- [x] It passes the ID of the image to the container
- [x] It makes Terraform create the image before the container
- [ ] Nothing about the order, until you add `depends_on`

Explanation: A reference is also a dependency. Terraform builds its order from the references, so `depends_on` is only needed for a link that no reference shows.

## What goes in Git

Which of these files belong in version control?

- [x] `main.tf`
- [x] `.terraform.lock.hcl`
- [ ] `terraform.tfstate`
- [ ] The `.terraform` folder

Explanation: The code and the lock file are shared, so that everyone gets the same provider versions. The state can hold passwords in plain text, and a copy in Git is out of date as soon as someone applies. `.terraform` is only a download cache that `terraform init` recreates.

## Changes made by hand

Someone removes the container with `docker rm --force tf-web`. What does the next `terraform plan` propose?

- [ ] Nothing, because the state still lists the container
- [x] Creating the container again
- [ ] Removing the container from the state, and leaving it gone

Explanation: Before planning, Terraform refreshes: it asks the provider about every object in the state, and finds the container missing. Its job is to make the real world match the code, so it plans to create it again.
