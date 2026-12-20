---
translationOf: a86b9f4e50a8
title: Comprueba lo que has entendido
description: Cinco preguntas sobre imágenes, contenedores y comandos de uso diario.
---

## Question 1

¿Qué es Docker?

- [ ] Un lenguaje de programación
- [x] Una plataforma de contenedores
- [ ] Un sistema operativo
- [ ] Una base de datos

Explanation: Docker construye, distribuye y ejecuta aplicaciones en contenedores.

## Question 2

¿Qué comando muestra los contenedores en ejecución?

- [ ] `docker images`
- [x] `docker ps`
- [ ] `docker build`
- [ ] `docker pull`

Explanation: `docker ps` muestra solo los contenedores en ejecución. Añade `--all` para incluir los detenidos.

## Question 3

Inicias un contenedor con `--publish 8080:80`. ¿Qué dirección abres en el navegador de tu propia máquina?

- [x] `http://localhost:8080`
- [ ] `http://localhost:80`
- [ ] `http://localhost:8080:80`

Explanation: El orden es **host:contenedor**. El puerto 8080 de tu máquina se redirige al puerto 80 de dentro del contenedor.

## Question 4

Un contenedor ha escrito archivos en su propio sistema de archivos. Ejecutas `docker rm` sobre él. ¿Qué pasa con los archivos?

- [ ] Se mueven a un volumen
- [ ] Se quedan en la imagen
- [x] Se borran junto con el contenedor

Explanation: La capa de escritura pertenece al contenedor. Usa un volumen para todo lo que deba sobrevivir a él.

## Question 5

¿Cuáles de estas afirmaciones son ciertas para los contenedores, pero **no** para las máquinas virtuales?

- [x] Comparten el kernel del host
- [x] Normalmente arrancan en menos de un segundo
- [ ] Aíslan el software del host
- [ ] Arrancan su propio sistema operativo

Explanation: Ambos aíslan el software. Solo los contenedores lo hacen sin arrancar un kernel aparte, y por eso son rápidos y pequeños.
