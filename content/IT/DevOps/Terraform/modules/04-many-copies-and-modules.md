---
title: Many copies and modules
description: Package code as a module, and create one copy of it per item of a map.
---

# Many copies and modules

Ten sites that differ only in their name and port should not take ten copies of the same block. A **module** packages the block once, and `for_each` makes as many copies as you need.

## A module for one site

A module is a folder of `.tf` files. Its variables are its inputs, its outputs are its results. Every configuration is already one, called the *root module*. In the `sites` folder, create `modules/site` with four files:

```terraform title="modules/site/versions.tf"
terraform {
  required_providers {
    docker = {
      source = "kreuzwerker/docker"
    }
  }
}
```

```terraform title="modules/site/variables.tf"
variable "name" { type = string }
variable "image" { type = string }
variable "port" { type = number }
```

```terraform title="modules/site/main.tf"
resource "docker_container" "this" {
  name  = var.name
  image = var.image

  ports {
    internal = 80
    external = var.port
  }
}
```

```terraform title="modules/site/outputs.tf"
output "url" { value = "http://localhost:${var.port}" }
```

`versions.tf` matters: without it, `terraform init` looks for a provider called `hashicorp/docker`, which does not exist. The version stays in the root module, which chooses it for everyone.

## One copy per site: for_each

In the root module, replace the `port` variable with a map, and give it a value:

```terraform title="variables.tf"
variable "sites" {
  description = "One nginx container per site: its name and the port it is published on."
  type        = map(number)
}
```

```terraform title="terraform.tfvars"
sites = {
  blue  = 8081
  green = 8082
}
```

In `main.tf`, replace the `docker_container` resource with a call to the module, and change the output:

```terraform title="main.tf"
module "site" {
  source   = "./modules/site"
  for_each = var.sites

  name  = "${local.prefix}-${each.key}"
  image = docker_image.nginx.image_id
  port  = each.value
}
```

```terraform title="outputs.tf"
output "urls" {
  description = "The address of each site."
  value       = { for name, site in module.site : name => site.url }
}
```

`for_each` makes one copy per entry of the map. Inside the block, `each.key` is the name of the site and `each.value` its port. Each copy has its own address, such as `module.site["blue"]`. Run `terraform init` so that Terraform finds the module. The plan destroys the old container and creates two new ones, `Plan: 2 to add, 0 to change, 1 to destroy.`, and `apply` ends with:

```text
urls = {
  "blue" = "http://localhost:8081"
  "green" = "http://localhost:8082"
}
```

`for_each` works the same way on a resource block. On real infrastructure, moving a resource into a module changes its address, so Terraform would replace it; a `moved` block tells Terraform that the old and new addresses are the same object.

## Why not count?

`count = 3` also makes copies, numbered `[0]`, `[1]` and `[2]`. With a list of names, that number is a position. Here, three containers were made with `count = length(var.workers)` from the list `["anna", "bo", "chen"]`. Remove `anna`, and every name after her moves up a place, so every container after her is replaced:

```text
  # docker_container.worker[0] must be replaced
      ~ name                                        = "tf-anna" -> "tf-bo" # forces replacement
  # docker_container.worker[1] must be replaced
      ~ name                                        = "tf-bo" -> "tf-chen" # forces replacement
  # docker_container.worker[2] will be destroyed
Plan: 2 to add, 0 to change, 3 to destroy.
```

With `for_each`, removing `blue` from the map removes `module.site["blue"]` and nothing else. Keep `count` for identical copies, and use `for_each` whenever copies have names.

## Modules from elsewhere

A module's `source` can also be the [Terraform Registry](https://registry.terraform.io/) or a Git repository. Pin its version as you pin providers: a Registry module takes a `version` argument, and a Git address a tag, such as `?ref=v1.2.0`. Read a module before you use it: it runs with your credentials.

## Try it yourself

1. Add a third site to `terraform.tfvars`. What is its address in the plan, and does anything else change?
2. Remove `blue` from the map. Which resources does the plan destroy?
3. Add a `restart` variable to the module with the default `"no"`, and set `restart = "unless-stopped"` in the module call. How many containers change, and how?

Next: [working in a team](05-working-in-a-team.md).
