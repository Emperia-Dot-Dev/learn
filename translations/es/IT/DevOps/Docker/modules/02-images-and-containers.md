---
translationOf: 2889e03416ab
title: Imágenes y contenedores
description: El ciclo de vida de un contenedor y adónde van sus datos.
---

# Imágenes y contenedores

Una **imagen** es un paquete de archivos de solo lectura con un poco de configuración: qué comando iniciar y qué variables definir. Un **contenedor** es una instancia en ejecución de una imagen.

Si has escrito código orientado a objetos, la relación te resultará familiar. La imagen es la clase y el contenedor es el objeto. Una sola imagen puede servir de base a cualquier número de contenedores.

## El ciclo de vida

```mermaid
stateDiagram-v2
    Created: Creado
    Running: En ejecución
    Exited: Terminado
    [*] --> Created: docker create
    Created --> Running: docker start
    [*] --> Running: docker run
    Running --> Exited: docker stop, o el proceso termina
    Exited --> Running: docker start
    Exited --> [*]: docker rm
```

Un contenedor vive exactamente el mismo tiempo que su proceso principal. Cuando ese proceso termina, el contenedor se detiene, pero sigue existiendo en el disco hasta que lo eliminas.

```bash
docker ps          # running containers
docker ps --all    # including the stopped ones
docker images      # images stored on this machine
```

## Mirar dentro

Tres comandos responden a la mayoría de las preguntas sobre un contenedor que da problemas:

```bash
docker logs --follow web     # what is it printing?
docker exec -it web sh       # open a shell inside it
docker inspect web           # every detail, as JSON
```

`docker exec` inicia un proceso *adicional* en un contenedor en ejecución. Salir de esa shell no detiene el contenedor.

## Los contenedores son desechables

Todo lo que escribe un contenedor va a una capa fina que le pertenece solo a él. Si eliminas el contenedor, la capa desaparece con él.

Es una ventaja: siempre puedes tirar un contenedor e iniciar uno limpio. También significa que una base de datos necesita otro lugar donde guardar sus archivos.

### Volúmenes

Un **volumen** es un almacenamiento gestionado por Docker que sobrevive a cualquier contenedor:

```bash
docker volume create pgdata
docker run --detach --name db \
  --env POSTGRES_PASSWORD=example \
  --volume pgdata:/var/lib/postgresql/data \
  postgres:17
```

Elimina el contenedor `db`, inicia otro con el mismo `--volume` y los datos seguirán ahí.

### Bind mounts

Un **bind mount** muestra dentro del contenedor una carpeta de tu máquina. Es ideal durante el desarrollo, porque los cambios se ven al instante:

```bash
docker run --rm --publish 8080:80 \
  --volume "$(pwd)/site:/usr/share/nginx/html:ro" \
  nginx:alpine
```

`:ro` hace que la carpeta sea de solo lectura para el contenedor, y `--rm` elimina el contenedor en cuanto se detiene.

> [!WARNING]
> `docker system prune --volumes` y `docker volume rm` borran datos para siempre. Comprueba qué hay en un volumen antes de eliminarlo.

## Pruébalo tú

1. Inicia el contenedor de nginx del ejemplo del bind mount con un `site/index.html` tuyo.
2. Edita el archivo y recarga la página.
3. Detén el contenedor y después ejecuta `docker ps --all`. ¿Por qué no está en la lista?
