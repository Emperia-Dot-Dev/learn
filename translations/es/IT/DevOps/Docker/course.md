---
translationOf: 0bae0c6eeca9
title: Fundamentos de Docker
description: Empaqueta una aplicación con todo lo que necesita y ejecútala igual en cualquier máquina.
duration: 3 horas
tags:
  - Docker
  - Contenedores
  - DevOps
objectives:
  - Explicar qué es un contenedor y en qué se diferencia de una máquina virtual
  - Ejecutar, inspeccionar y detener contenedores desde la línea de comandos
  - Escribir un Dockerfile que construya una imagen pequeña y aproveche bien la caché
  - Describir con Docker Compose una aplicación formada por varios contenedores
prerequisites:
  - Manejo básico de una terminal
  - Docker Desktop, o Docker Engine en Linux
---

# Fundamentos de Docker

«En mi máquina funciona» hace gracia porque todo el mundo lo ha vivido. El código es el mismo, pero la versión del lenguaje, las bibliotecas del sistema o una variable de entorno no lo son.

Docker lo resuelve distribuyendo el código *junto con* su entorno. Construyes una **imagen** una sola vez, y todas las máquinas que la ejecutan reciben los mismos archivos, las mismas versiones y el mismo comando de arranque.

## Cómo funciona este curso

La primera vez, lee las lecciones en orden. Son breves y cada una termina con algo para probar en tu propia terminal. Escribir los comandos enseña mucho más que leerlos.

| Parte | Qué harás |
| --- | --- |
| [Introducción](modules/01-introduction.md) | Ejecutar tu primer contenedor y entender qué ha pasado |
| [Imágenes y contenedores](modules/02-images-and-containers.md) | Gestionar el ciclo de vida de los contenedores y conservar sus datos |
| [Escribir un Dockerfile](modules/03-writing-a-dockerfile.md) | Empaquetar tu propia aplicación |
| [Docker Compose](modules/04-docker-compose.md) | Ejecutar varios contenedores como una sola aplicación |

Ten la [referencia de comandos](docker-command-reference.pdf) abierta junto a la terminal. Cabe en una página.

## La visión general

Escribes los comandos en el **cliente** de Docker. Este los envía al **daemon** de Docker, un programa en segundo plano que hace el trabajo: construye imágenes, las descarga de un **registro** e inicia contenedores.

![El cliente de Docker envía comandos al daemon de Docker, que está en el host. El daemon descarga imágenes de un registro e inicia contenedores a partir de ellas.](docker-architecture.png)

> [!TIP]
> Comprueba que Docker está listo antes de empezar. `docker version` debería mostrar una sección *Client* y otra *Server*. Si falta *Server*, el daemon no se está ejecutando.
