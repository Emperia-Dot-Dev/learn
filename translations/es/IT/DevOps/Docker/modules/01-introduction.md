---
translationOf: 35ca02ebd355
title: Introducción a los contenedores
description: Qué es un contenedor, qué no es y cómo ejecutar el primero.
---

# Introducción a los contenedores

Un **contenedor** es un proceso normal que se ejecuta en tu equipo, con una diferencia: el sistema operativo le muestra una visión privada del mundo. Tiene sus propios archivos, su propia red y su propia lista de procesos, y no puede ver los tuyos.

## Los contenedores no son máquinas virtuales

Ambos aíslan el software, pero en niveles distintos. Una máquina virtual emula el hardware y arranca un sistema operativo completo. Un contenedor comparte el kernel que ya está en marcha.

| | Contenedor | Máquina virtual |
| --- | --- | --- |
| Aísla | Un proceso | Un equipo completo |
| Kernel | Compartido con el host | El suyo propio |
| Arranca en | Normalmente, menos de un segundo | De segundos a minutos |
| Tamaño habitual | Megabytes | Gigabytes |

Como el kernel se comparte, los contenedores de Linux necesitan un kernel de Linux. En macOS y Windows, Docker Desktop ejecuta para ellos una pequeña máquina virtual con Linux, sin que lo notes.

## Ejecuta tu primer contenedor

```bash
docker run hello-world
```

Docker muestra un mensaje breve. Por detrás han ocurrido cuatro cosas:

```mermaid
sequenceDiagram
    participant You as Tú
    participant Daemon as Daemon de Docker
    participant Hub as Docker Hub
    You->>Daemon: docker run hello-world
    Daemon->>Daemon: ¿Está aquí la imagen? No.
    Daemon->>Hub: Descargar hello-world
    Hub-->>Daemon: Capas de la imagen
    Daemon->>You: Iniciar el contenedor y mostrar su salida
```

Ejecuta otra vez el mismo comando. Ahora no hay descarga, porque la imagen ya está guardada en tu máquina.

## Algo más útil

Un servidor web es un mejor ejemplo, porque se queda en ejecución:

```bash
docker run --detach --publish 8080:80 --name web nginx:alpine
```

Abre <http://localhost:8080> y deberías ver la página de bienvenida de nginx. Vamos por partes:

- `--detach` ejecuta el contenedor en segundo plano y te devuelve la terminal.
- `--publish 8080:80` conecta el puerto 8080 de tu máquina con el puerto 80 de dentro del contenedor. El orden siempre es **host:contenedor**.
- `--name web` le da un nombre, para que puedas referirte a él más adelante.
- `nginx:alpine` es la imagen: el nombre y, después, una *etiqueta* (tag) que selecciona una versión.

Cuando termines, detenlo y elimínalo:

```bash
docker stop web
docker rm web
```

> [!NOTE]
> Las opciones cortas hacen lo mismo: `docker run -d -p 8080:80 --name web nginx:alpine`. Este curso las escribe completas hasta que te resulten familiares.

## Pruébalo tú

1. Inicia de nuevo el contenedor de nginx, esta vez en el puerto 3000 de tu máquina.
2. Inicia un *segundo* contenedor de nginx en el puerto 3001, sin detener el primero.
3. ¿Qué tiene que ser diferente entre los dos comandos, y por qué?

Siguiente: [qué es realmente una imagen](02-images-and-containers.md).
