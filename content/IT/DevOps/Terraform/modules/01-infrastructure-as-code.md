---
title: Infrastructure as code
description: Why you describe infrastructure in files, and how Terraform turns them into real resources.
---

# Infrastructure as code

**Infrastructure as code** means describing servers, networks, databases and the rest in text files, and letting a tool create them. The files live in Git, so every change is a commit: it can be reviewed before it happens, and anyone can see later who made it and why.

## Imperative and declarative

An **imperative** script lists steps. This one works once:

```bash
docker run --detach --name web --publish 8080:80 nginx:1.30-alpine
```

The second time, it fails, because the container already exists:

```text
docker: Error response from daemon: Conflict. The container name "/web" is already in use by container "bf3c9f94145c...". You have to remove (or rename) that container to be able to reuse that name.
```

To be safe to run again, a script has to check everything itself: does the container exist, is it the right version, on the right port? If you ran the command, remove the container with `docker rm --force web`.

A **declarative** tool works the other way round. You describe the result you want; the tool compares it with what exists and works out the steps. Terraform is declarative, so running it twice is safe: the second time, there is nothing to do.

## Terraform and its providers

Terraform reads files ending in `.tf`, written in a language called HCL. It knows nothing about Docker or any cloud by itself. **Providers** do that: plugins that turn your code into calls to an API. There are providers for AWS, Azure, Google Cloud, Kubernetes, GitHub and thousands more. This course uses the Docker provider, so everything runs on your machine. On a cloud, the resources have other names, but the workflow is the same. You may also meet OpenTofu, an open-source fork of Terraform: it accepts the same code, and you type `tofu` where this course types `terraform`.

Install Terraform with the instructions for your system on the [official install page](https://developer.hashicorp.com/terraform/install), then check that it responds:

```console
$ terraform version
Terraform v1.17.3
on linux_amd64
```

## A first configuration

Create an empty folder called `hello-terraform`, and in it a file called `main.tf`:

```terraform title="main.tf"
terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 4.7"
    }
  }
}

provider "docker" {}

resource "docker_image" "nginx" {
  name = "nginx:1.30-alpine"
}

resource "docker_container" "web" {
  name  = "tf-web"
  image = docker_image.nginx.image_id

  ports {
    internal = 80
    external = 8080
  }
}
```

- The `terraform` block lists the providers this code needs. `~> 4.7` accepts 4.7 and any later 4.x, but not 5.0, which may change how the code behaves.
- The `provider` block configures a provider. Empty, it connects to the Docker on your machine. If Docker runs in another context (`docker context ls` shows which), set the `DOCKER_CONTEXT` environment variable to its name.
- Each `resource` block describes one thing that should exist: an image, and a container started from it.

## The workflow

```mermaid
flowchart LR
    Init["terraform init"] --> Plan["terraform plan"] --> Apply["terraform apply"]
    Apply -- "edit the code" --> Plan
    Apply --> Destroy["terraform destroy"]
```

**`terraform init`** prepares the folder. It downloads the providers into a hidden `.terraform` folder, here `kreuzwerker/docker v4.7.0`, and ends with `Terraform has been successfully initialized!`

**`terraform plan`** shows what would change, and changes nothing. It lists both resources; here is the image. `+` means *create*, and some values, like the ID of the image, are only known once it exists:

```text
  # docker_image.nginx will be created
  + resource "docker_image" "nginx" {
      + id          = (known after apply)
      + image_id    = (known after apply)
      + name        = "nginx:1.30-alpine"
      + repo_digest = (known after apply)
    }

Plan: 2 to add, 0 to change, 0 to destroy.
```

**`terraform apply`** shows the plan again and waits until you type `yes`:

```text
docker_image.nginx: Creating...
docker_image.nginx: Creation complete after 54s [id=sha256:83cc137be609...nginx:1.30-alpine]
docker_container.web: Creating...
docker_container.web: Creation complete after 5s [id=f2f4b531be5d...]

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
```

Open <http://localhost:8080> to see the nginx welcome page. Then run `terraform apply` again. Where the script failed, Terraform says `No changes. Your infrastructure matches the configuration.`

**`terraform destroy`** removes everything the configuration created. It shows a plan with `-` in front of each resource first, and asks for `yes`.

## Try it yourself

1. Run `terraform apply`, then `docker ps`. Where do the container's name and port come from?
2. Remove the container behind Terraform's back with `docker rm --force tf-web`, then run `terraform plan`. What does Terraform want to do?
3. Run `terraform destroy`, then `docker ps --all` and `docker images nginx`. What is left?

Next: [resources, providers and state](02-resources-providers-and-state.md).
