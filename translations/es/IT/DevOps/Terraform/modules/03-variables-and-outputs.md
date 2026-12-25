---
translationOf: f355a19b8164
title: Variables y valores de salida
description: Da entradas y salidas a una configuración, y mantén las contraseñas fuera del código.
---

# Variables y valores de salida

Hasta ahora, todos los valores estaban escritos en el código. Eso vale para una vez, pero no cuando lo mismo debe funcionar como una copia de desarrollo y otra de producción, en puertos distintos. Las **variables** son las entradas de una configuración, y los **valores de salida** (outputs) son lo que devuelve.

Crea una carpeta llamada `sites`, copia los bloques `terraform` y `provider` de la lección 1 en un archivo llamado `providers.tf`, y ejecuta `terraform init` en ella. Terraform lee todos los archivos `.tf` de una carpeta como una sola configuración, así que puedes repartir el código según su función.

## Variables de entrada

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

`type` rechaza los valores del tipo equivocado, `default` hace que una variable sea opcional, y `validation` añade una regla propia. Si más adelante ejecutas `terraform plan -var environment=staging`, Terraform se detiene con tu mensaje: `The environment must be "dev" or "prod".`

## Usarlas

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

El código lee una variable como `var.port`, y `${...}` mete un valor dentro de una cadena. Un **valor local** como `local.prefix` da nombre a una expresión que usas más de una vez.

## Dar valores

`port` no tiene valor predeterminado, así que necesita un valor. Terraform carga por sí solo `terraform.tfvars`, y cualquier archivo que termine en `.auto.tfvars`:

```terraform title="terraform.tfvars"
port = 8080
```

Hay otras formas. Los valores de la línea de comandos, con `-var port=8081` o `-var-file=prod.tfvars`, tienen prioridad sobre los archivos. Los archivos tienen prioridad sobre las variables de entorno como `TF_VAR_port=8081`. Si una variable no tiene ningún valor, Terraform te lo pregunta cuando ejecutas `plan`.

> [!WARNING]
> Otro archivo `.tfvars` no crea un segundo entorno. Esta carpeta tiene un solo estado, así que `terraform apply -var environment=prod` *sustituye* el sitio de desarrollo por uno de producción. Cada entorno necesita su propio estado, por ejemplo su propia carpeta.

## Valores de salida

```terraform title="outputs.tf"
output "url" {
  description = "Where to open the site."
  value       = "http://localhost:${var.port}"
}
```

`terraform apply` muestra los valores de salida al final: `url = "http://localhost:8080"`. `terraform output` los vuelve a mostrar en cualquier momento, y `terraform output -raw url` muestra el valor sin nada más, para los scripts. Los valores de salida también son la forma en que una configuración pasa valores a otra, como verás en la siguiente lección.

## Valores sensibles

Una base de datos necesita una contraseña, y la contraseña nunca debe estar en el código. Declárala sin valor predeterminado y márcala como `sensitive`:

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

`keep_locally = true` deja la imagen en tu máquina cuando ejecutas `destroy`. Define la contraseña con una variable de entorno, escrita de forma que no aparezca en pantalla ni quede en el historial de tu shell:

```bash
read -rs TF_VAR_db_password
export TF_VAR_db_password
```

Ahora el plan muestra `env = (sensitive value)`. Un valor de salida que contenga la contraseña también tiene que marcarse con `sensitive = true`, o Terraform se negará a hacer el plan.

> [!CAUTION]
> `sensitive` solo oculta un valor en pantalla. El estado lo guarda en texto plano: ejecuta `grep POSTGRES_PASSWORD terraform.tfstate` y compruébalo. Quien pueda leer el estado puede leer todos los secretos que contiene.

## Pruébalo tú

1. Ejecuta `terraform apply`, abre la dirección que muestra y vuelve a aplicar con `-var port=8081`. ¿Por qué se sustituye el contenedor?
2. Ejecuta `TF_VAR_port=8082 terraform plan`. ¿Por qué no cambia nada?
3. Añade un valor de salida con el nombre del contenedor de la base de datos. ¿Necesita `sensitive = true`? Prueba también con uno que use `docker_container.db.env`.

Siguiente: [muchas copias y módulos](04-many-copies-and-modules.md).
