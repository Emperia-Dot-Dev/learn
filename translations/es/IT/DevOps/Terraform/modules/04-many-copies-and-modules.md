---
translationOf: 50cd8b9db5a3
title: Muchas copias y módulos
description: Empaqueta el código como un módulo y crea una copia por cada elemento de un mapa.
---

# Muchas copias y módulos

Diez sitios que solo se diferencian en el nombre y el puerto no deberían necesitar diez copias del mismo bloque. Un **módulo** empaqueta el bloque una sola vez, y `for_each` hace todas las copias que necesites.

## Un módulo para un sitio

Un módulo es una carpeta de archivos `.tf`. Sus variables son sus entradas, y sus valores de salida, sus resultados. Toda configuración ya es un módulo, llamado *módulo raíz*. En la carpeta `sites`, crea `modules/site` con cuatro archivos:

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

`versions.tf` es importante: sin él, `terraform init` busca un proveedor llamado `hashicorp/docker`, que no existe. La versión se queda en el módulo raíz, que la elige para todos.

## Una copia por sitio: for_each

En el módulo raíz, sustituye la variable `port` por un mapa, y dale un valor:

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

En `main.tf`, sustituye el recurso `docker_container` por una llamada al módulo, y cambia el valor de salida:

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

`for_each` hace una copia por cada entrada del mapa. Dentro del bloque, `each.key` es el nombre del sitio y `each.value`, su puerto. Cada copia tiene su propia dirección, como `module.site["blue"]`. Ejecuta `terraform init` para que Terraform encuentre el módulo. El plan destruye el contenedor antiguo y crea dos nuevos, `Plan: 2 to add, 0 to change, 1 to destroy.`, y `apply` termina con:

```text
urls = {
  "blue" = "http://localhost:8081"
  "green" = "http://localhost:8082"
}
```

`for_each` funciona igual en un bloque de recurso. En una infraestructura real, mover un recurso a un módulo cambia su dirección, así que Terraform lo sustituiría; un bloque `moved` le dice a Terraform que la dirección antigua y la nueva son el mismo objeto.

## ¿Por qué no count?

`count = 3` también hace copias, numeradas `[0]`, `[1]` y `[2]`. Con una lista de nombres, ese número es una posición. Aquí se crearon tres contenedores con `count = length(var.workers)` a partir de la lista `["anna", "bo", "chen"]`. Quita `anna`, y todos los nombres que van después suben un puesto, así que se sustituyen todos los contenedores que van después:

```text
  # docker_container.worker[0] must be replaced
      ~ name                                        = "tf-anna" -> "tf-bo" # forces replacement
  # docker_container.worker[1] must be replaced
      ~ name                                        = "tf-bo" -> "tf-chen" # forces replacement
  # docker_container.worker[2] will be destroyed
Plan: 2 to add, 0 to change, 3 to destroy.
```

Con `for_each`, quitar `blue` del mapa elimina `module.site["blue"]` y nada más. Reserva `count` para copias idénticas, y usa `for_each` siempre que las copias tengan nombre.

## Módulos de otros sitios

El `source` de un módulo también puede ser el [Terraform Registry](https://registry.terraform.io/) o un repositorio de Git. Fija su versión igual que fijas la de los proveedores: un módulo del Registry acepta un argumento `version`, y una dirección de Git, una etiqueta, como `?ref=v1.2.0`. Lee un módulo antes de usarlo: se ejecuta con tus credenciales.

## Pruébalo tú

1. Añade un tercer sitio a `terraform.tfvars`. ¿Cuál es su dirección en el plan, y cambia algo más?
2. Quita `blue` del mapa. ¿Qué recursos destruye el plan?
3. Añade al módulo una variable `restart` con el valor predeterminado `"no"`, y pon `restart = "unless-stopped"` en la llamada al módulo. ¿Cuántos contenedores cambian, y cómo?

Siguiente: [trabajar en equipo](05-working-in-a-team.md).
