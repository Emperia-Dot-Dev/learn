---
title: Variables and outputs
description: Give a configuration inputs and outputs, and keep passwords out of the code.
---

# Variables and outputs

So far every value was written into the code. That is fine once, but not when the same set-up should run as a development and a production copy, on different ports. **Variables** are the inputs of a configuration, and **outputs** are what it reports back.

Create a folder called `sites`, copy the `terraform` and `provider` blocks from Lesson 1 into a file called `providers.tf`, and run `terraform init` there. Terraform reads every `.tf` file in a folder as one configuration, so you can split the code by purpose.

## Input variables

```terraform title="variables.tf"
variable "environment" {
  description = "The environment this site belongs to: dev or prod."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "The environment must be \"dev\" or \"prod\"."
  }
}

variable "port" {
  description = "The port on your machine that the site is published on."
  type        = number
}
```

`type` rejects the wrong kind of value, `default` makes a variable optional, and `validation` adds a rule of your own. Run `terraform plan -var environment=staging` later, and Terraform stops with your message: `The environment must be "dev" or "prod".`

## Using them

```terraform title="main.tf"
locals {
  prefix = "tf-${var.environment}"
}

resource "docker_image" "nginx" {
  name = "nginx:1.31-alpine"
}

resource "docker_container" "site" {
  name  = "${local.prefix}-site"
  image = docker_image.nginx.image_id

  ports {
    internal = 80
    external = var.port
  }
}
```

The code reads a variable as `var.port`, and `${...}` puts a value inside a string. A **local value** such as `local.prefix` names an expression that you use more than once.

## Giving values

`port` has no default, so it needs a value. Terraform loads `terraform.tfvars` by itself, and any file ending in `.auto.tfvars`:

```terraform title="terraform.tfvars"
port = 8080
```

There are other ways. Values on the command line, with `-var port=8081` or `-var-file=prod.tfvars`, win over the files. The files win over environment variables like `TF_VAR_port=8081`. A variable that has no value at all is asked for when you run `plan`.

> [!WARNING]
> Another `.tfvars` file does not make a second environment. This folder has one state, so `terraform apply -var environment=prod` *replaces* the dev site with a prod one. Each environment needs its own state, for example its own folder.

## Outputs

```terraform title="outputs.tf"
output "url" {
  description = "Where to open the site."
  value       = "http://localhost:${var.port}"
}
```

`terraform apply` prints the outputs at the end: `url = "http://localhost:8080"`. `terraform output` prints them again at any time, and `terraform output -raw url` prints the bare value, for scripts. Outputs are also how one configuration hands values to another, as the next lesson shows.

## Sensitive values

A database needs a password, and the password must never be in the code. Declare it without a default, and mark it `sensitive`:

```terraform title="database.tf"
variable "db_password" {
  description = "Password of the postgres user in the database container."
  type        = string
  sensitive   = true
}

resource "docker_image" "postgres" {
  name         = "postgres:18-alpine"
  keep_locally = true
}

resource "docker_container" "db" {
  name  = "${local.prefix}-db"
  image = docker_image.postgres.image_id
  env   = ["POSTGRES_PASSWORD=${var.db_password}"]
}
```

`keep_locally = true` leaves the image on your machine when you run `destroy`. Set the password through an environment variable, typed so that it neither shows on screen nor lands in your shell history:

```bash
read -rs TF_VAR_db_password
export TF_VAR_db_password
```

The plan now shows `env = (sensitive value)`. An output that contains the password has to be marked `sensitive = true` as well, or Terraform refuses to plan.

> [!CAUTION]
> `sensitive` only hides a value on screen. The state stores it in plain text: run `grep POSTGRES_PASSWORD terraform.tfstate` and see. Whoever can read the state can read every secret in it.

## Try it yourself

1. Run `terraform apply`, open the address it prints, then apply again with `-var port=8081`. Why is the container replaced?
2. Run `TF_VAR_port=8082 terraform plan`. Why does nothing change?
3. Add an output with the name of the database container. Does it need `sensitive = true`? Try one with `docker_container.db.env` too.

Next: [many copies and modules](04-many-copies-and-modules.md).
