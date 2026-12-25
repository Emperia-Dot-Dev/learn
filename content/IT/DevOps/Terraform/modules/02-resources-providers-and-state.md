---
title: Resources, providers and state
description: How Terraform links your code to real objects, and how to read a plan before you approve it.
---

# Resources, providers and state

In the last lesson, the second `apply` knew there was nothing left to do. This lesson shows how Terraform knows, and how to read what it tells you before it acts. Keep working in `hello-terraform`, and run `terraform apply` first if you destroyed everything.

## Resources and references

```terraform
resource "docker_container" "web" {
  name  = "tf-web"
  image = docker_image.nginx.image_id
}
```

- `docker_container` is the resource **type**. Its prefix, `docker`, names the provider that handles it.
- `web` is a **local name**, which only exists inside Terraform. Type and name together make the **address**: `docker_container.web`.
- `name` and `image` are **arguments**, set by you. A resource also has **attributes** that the provider fills in once the object exists, like the `image_id` of the image.

`docker_image.nginx.image_id` is a **reference**, and it creates a **dependency**: Terraform creates the image before the container, and destroys them in the opposite order. Resources that do not depend on each other are created in parallel. You rarely state the order yourself: `depends_on` exists for the rare link that no reference shows.

## The lock file

`terraform init` wrote `.terraform.lock.hcl`, which records the exact provider version it chose, with checksums of the download. Commit this file. Everyone who runs `init` then gets the same version, until someone runs `terraform init -upgrade` on purpose. The `.terraform` folder is only a download cache and stays out of Git.

## The state file

After the first `apply`, a file called `terraform.tfstate` appeared. It is Terraform's memory: a JSON file that maps each address in your code to a real object.

```console
$ terraform state list
docker_container.web
docker_image.nginx
```

`terraform state show docker_container.web` prints everything Terraform knows about the container, including its ID. Without that record, Terraform could not tell *its* container from any other. Two rules follow:

- **Never edit the state by hand.** One mistake and Terraform forgets a resource, or tries to create one that exists. The `terraform state mv` and `terraform state rm` commands exist for the rare repair.
- **Never commit it.** It holds every attribute in plain text, passwords included, and a copy in Git is out of date as soon as someone else applies. [The last lesson](05-working-in-a-team.md) shows where state lives in a team.

```text title=".gitignore"
.terraform/
*.tfstate
*.tfstate.*
```

## Reading a plan

Before every plan, Terraform **refreshes**: it asks the provider about each object in the state. Then it compares the real objects with your code, and marks each change with a symbol:

| Symbol | Action |
| --- | --- |
| `+` | Create |
| `~` | Update in place |
| `-/+` | Destroy, then create a replacement |
| `-` | Destroy |

Some arguments can change on a running object. Add `restart = "unless-stopped"` to the container, and the plan updates it in place:

```text
  # docker_container.web will be updated in-place
  ~ resource "docker_container" "web" {
        id                                          = "229897e097fd..."
        name                                        = "tf-web"
      ~ restart                                     = "no" -> "unless-stopped"
        # (50 unchanged attributes hidden)
```

Others cannot. Docker cannot change the ports of an existing container, so changing `external = 8080` to `8081` replaces it:

```text
  # docker_container.web must be replaced
-/+ resource "docker_container" "web" {
      ...
      ~ ports {
          ~ external = 8080 -> 8081 # forces replacement
```

`# forces replacement` points at the argument responsible. A replacement means a short outage, and for a database perhaps lost data, so look for it before you type `yes`.

Changes also travel along references. Change the image to `nginx:1.31-alpine` and the image is replaced, which gives it a new ID, which replaces the container: `Plan: 2 to add, 0 to change, 2 to destroy.`

## Changes made by hand

In the last lesson you removed the container with `docker rm`, and the plan wanted to create it again. The refresh found it gone, and Terraform's job is to make the real world match the code. In the same way, if someone changes a setting by hand that the code describes, for example with `docker update --restart no tf-web`, the next `apply` changes it back. Make every change in the code.

## Try it yourself

1. Add `restart = "unless-stopped"`, apply, and check the result with `docker inspect --format '{{.HostConfig.RestartPolicy.Name}}' tf-web`.
2. Change the external port to 8081. Which line of the plan explains the replacement? Apply, and open the new address.
3. Change the image to `nginx:1.31-alpine` and read the plan. Why is the container replaced although you did not touch it?

When you are done, run `terraform destroy` and check what you remember with the [quiz](../quizzes/quiz.md).

Next: [variables and outputs](03-variables-and-outputs.md).
