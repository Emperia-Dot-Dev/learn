---
translationOf: f4ba55b6b6ff
title: Infraestructura como código
description: Por qué se describe la infraestructura en archivos, y cómo los convierte Terraform en recursos reales.
---

# Infraestructura como código

**Infraestructura como código** significa describir en archivos de texto los servidores, las redes, las bases de datos y todo lo demás, y dejar que una herramienta los cree. Los archivos viven en Git, así que cada cambio es un commit: se puede revisar antes de que ocurra, y cualquiera puede ver después quién lo hizo y por qué.

## Imperativo y declarativo

Un script **imperativo** enumera pasos. Este funciona una vez:

```bash
docker run --detach --name web --publish 8080:80 nginx:1.30-alpine
```

La segunda vez falla, porque el contenedor ya existe:

```text
docker: Error response from daemon: Conflict. The container name "/web" is already in use by container "bf3c9f94145c...". You have to remove (or rename) that container to be able to reuse that name.
```

Para que sea seguro volver a ejecutarlo, un script tiene que comprobarlo todo por su cuenta: ¿existe el contenedor?, ¿tiene la versión correcta?, ¿está en el puerto correcto? Si has ejecutado el comando, elimina el contenedor con `docker rm --force web`.

Una herramienta **declarativa** funciona al revés. Describes el resultado que quieres; la herramienta lo compara con lo que existe y calcula los pasos. Terraform es declarativo, así que ejecutarlo dos veces es seguro: la segunda vez no hay nada que hacer.

## Terraform y sus proveedores

Terraform lee los archivos que terminan en `.tf`, escritos en un lenguaje llamado HCL. Por sí solo no sabe nada de Docker ni de ninguna nube. Eso lo hacen los **proveedores** (providers): plugins que convierten tu código en llamadas a una API. Hay proveedores para AWS, Azure, Google Cloud, Kubernetes, GitHub y miles más. Este curso usa el proveedor de Docker, así que todo se ejecuta en tu máquina. En una nube, los recursos tienen otros nombres, pero el flujo de trabajo es el mismo. Puede que también te encuentres con OpenTofu, un fork de código abierto de Terraform: acepta el mismo código, y escribes `tofu` donde este curso escribe `terraform`.

Instala Terraform con las instrucciones para tu sistema de la [página oficial de instalación](https://developer.hashicorp.com/terraform/install), y comprueba que responde:

```console
$ terraform version
Terraform v1.17.3
on linux_amd64
```

## Una primera configuración

Crea una carpeta vacía llamada `hello-terraform` y, dentro, un archivo llamado `main.tf`:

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

- El bloque `terraform` enumera los proveedores que necesita este código. `~> 4.7` acepta la 4.7 y cualquier 4.x posterior, pero no la 5.0, que podría cambiar el comportamiento del código.
- El bloque `provider` configura un proveedor. Vacío, se conecta al Docker de tu máquina. Si Docker se ejecuta en otro contexto (`docker context ls` te dice cuál), pon su nombre en la variable de entorno `DOCKER_CONTEXT`.
- Cada bloque `resource` describe una cosa que debe existir: una imagen, y un contenedor iniciado a partir de ella.

## El flujo de trabajo

```mermaid
flowchart LR
    Init["terraform init"] --> Plan["terraform plan"] --> Apply["terraform apply"]
    Apply -- "editar el código" --> Plan
    Apply --> Destroy["terraform destroy"]
```

**`terraform init`** prepara la carpeta. Descarga los proveedores en una carpeta oculta `.terraform`, aquí `kreuzwerker/docker v4.7.0`, y termina con `Terraform has been successfully initialized!`

**`terraform plan`** muestra lo que cambiaría, y no cambia nada. Enumera los dos recursos; aquí tienes la imagen. `+` significa *crear*, y algunos valores, como el ID de la imagen, solo se conocen cuando ya existe:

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

**`terraform apply`** vuelve a mostrar el plan y espera a que escribas `yes`:

```text
docker_image.nginx: Creating...
docker_image.nginx: Creation complete after 54s [id=sha256:83cc137be609...nginx:1.30-alpine]
docker_container.web: Creating...
docker_container.web: Creation complete after 5s [id=f2f4b531be5d...]

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
```

Abre <http://localhost:8080> para ver la página de bienvenida de nginx. Después, ejecuta `terraform apply` otra vez. Donde el script fallaba, Terraform dice `No changes. Your infrastructure matches the configuration.`

**`terraform destroy`** elimina todo lo que ha creado la configuración. Primero muestra un plan con `-` delante de cada recurso, y pide `yes`.

## Pruébalo tú

1. Ejecuta `terraform apply` y después `docker ps`. ¿De dónde salen el nombre y el puerto del contenedor?
2. Elimina el contenedor a espaldas de Terraform con `docker rm --force tf-web`, y ejecuta `terraform plan`. ¿Qué quiere hacer Terraform?
3. Ejecuta `terraform destroy` y después `docker ps --all` y `docker images nginx`. ¿Qué queda?

Siguiente: [recursos, proveedores y estado](02-resources-providers-and-state.md).
