---
translationOf: 2cc8e7f51fa6
title: Recursos, proveedores y estado
description: Cómo une Terraform tu código con los objetos reales, y cómo leer un plan antes de aprobarlo.
---

# Recursos, proveedores y estado

En la lección anterior, el segundo `apply` sabía que no quedaba nada por hacer. Esta lección muestra cómo lo sabe Terraform, y cómo leer lo que te dice antes de que actúe. Sigue trabajando en `hello-terraform`, y ejecuta antes `terraform apply` si lo destruiste todo.

## Recursos y referencias

```terraform
resource "docker_container" "web" {
  name  = "tf-web"
  image = docker_image.nginx.image_id
}
```

- `docker_container` es el **tipo** de recurso. Su prefijo, `docker`, indica el proveedor que lo gestiona.
- `web` es un **nombre local**, que solo existe dentro de Terraform. El tipo y el nombre juntos forman la **dirección**: `docker_container.web`.
- `name` e `image` son **argumentos**, y los defines tú. Un recurso también tiene **atributos**, que el proveedor rellena cuando el objeto ya existe, como el `image_id` de la imagen.

`docker_image.nginx.image_id` es una **referencia**, y crea una **dependencia**: Terraform crea la imagen antes que el contenedor, y los destruye en el orden inverso. Los recursos que no dependen unos de otros se crean en paralelo. Rara vez tienes que indicar el orden tú: `depends_on` existe para el raro vínculo que ninguna referencia muestra.

## El archivo de bloqueo

`terraform init` ha escrito `.terraform.lock.hcl`, que registra la versión exacta del proveedor que eligió, con sumas de comprobación de la descarga. Haz commit de este archivo. Así, todos los que ejecutan `init` obtienen la misma versión, hasta que alguien ejecute `terraform init -upgrade` a propósito. La carpeta `.terraform` es solo una caché de descargas y se queda fuera de Git.

## El archivo de estado

Después del primer `apply` apareció un archivo llamado `terraform.tfstate`. Es la memoria de Terraform: un archivo JSON que asocia cada dirección de tu código con un objeto real.

```console
$ terraform state list
docker_container.web
docker_image.nginx
```

`terraform state show docker_container.web` muestra todo lo que Terraform sabe del contenedor, incluido su ID. Sin ese registro, Terraform no podría distinguir *su* contenedor de cualquier otro. De ahí se derivan dos reglas:

- **Nunca edites el estado a mano.** Basta un error para que Terraform olvide un recurso, o intente crear uno que ya existe. Los comandos `terraform state mv` y `terraform state rm` existen para las raras reparaciones.
- **Nunca hagas commit de él.** Contiene todos los atributos en texto plano, contraseñas incluidas, y una copia en Git queda desfasada en cuanto otra persona aplica cambios. [La última lección](05-working-in-a-team.md) muestra dónde se guarda el estado en un equipo.

```text title=".gitignore"
.terraform/
*.tfstate
*.tfstate.*
```

## Leer un plan

Antes de cada plan, Terraform **refresca** su información (refresh): pregunta al proveedor por cada objeto del estado. Después compara los objetos reales con tu código, y marca cada cambio con un símbolo:

| Símbolo | Acción |
| --- | --- |
| `+` | Crear |
| `~` | Actualizar en el sitio |
| `-/+` | Destruir y después crear un sustituto |
| `-` | Destruir |

Algunos argumentos pueden cambiar en un objeto en marcha. Añade `restart = "unless-stopped"` al contenedor, y el plan lo actualiza en el sitio:

```text
  # docker_container.web will be updated in-place
  ~ resource "docker_container" "web" {
        id                                          = "229897e097fd..."
        name                                        = "tf-web"
      ~ restart                                     = "no" -> "unless-stopped"
        # (50 unchanged attributes hidden)
```

Otros no. Docker no puede cambiar los puertos de un contenedor que ya existe, así que cambiar `external = 8080` a `8081` lo sustituye:

```text
  # docker_container.web must be replaced
-/+ resource "docker_container" "web" {
      ...
      ~ ports {
          ~ external = 8080 -> 8081 # forces replacement
```

`# forces replacement` señala el argumento responsable. Una sustitución supone un breve corte del servicio y, en una base de datos, quizá datos perdidos, así que búscala antes de escribir `yes`.

Los cambios también se propagan por las referencias. Cambia la imagen a `nginx:1.31-alpine` y la imagen se sustituye, con lo que recibe un ID nuevo, con lo que se sustituye el contenedor: `Plan: 2 to add, 0 to change, 2 to destroy.`

## Cambios hechos a mano

En la lección anterior eliminaste el contenedor con `docker rm`, y el plan quería volver a crearlo. Al refrescar, Terraform vio que había desaparecido, y su trabajo es hacer que el mundo real coincida con el código. Del mismo modo, si alguien cambia a mano un ajuste que el código describe, por ejemplo con `docker update --restart no tf-web`, el siguiente `apply` lo devuelve a su valor. Haz todos los cambios en el código.

## Pruébalo tú

1. Añade `restart = "unless-stopped"`, aplica y comprueba el resultado con `docker inspect --format '{{.HostConfig.RestartPolicy.Name}}' tf-web`.
2. Cambia el puerto externo a 8081. ¿Qué línea del plan explica la sustitución? Aplica, y abre la nueva dirección.
3. Cambia la imagen a `nginx:1.31-alpine` y lee el plan. ¿Por qué se sustituye el contenedor, si no lo has tocado?

Cuando termines, ejecuta `terraform destroy` y comprueba lo que recuerdas con el [cuestionario](../quizzes/quiz.md).

Siguiente: [variables y valores de salida](03-variables-and-outputs.md).
