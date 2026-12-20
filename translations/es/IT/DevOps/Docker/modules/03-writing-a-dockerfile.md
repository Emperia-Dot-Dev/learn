---
translationOf: e855c788aa49
title: Escribir un Dockerfile
description: Empaqueta tu propia aplicación en una imagen pequeña que se reconstruye rápido.
---

# Escribir un Dockerfile

Un **Dockerfile** es una receta. Cada instrucción añade algo a la imagen, y `docker build` las sigue de arriba abajo.

## Una primera versión

Este es un pequeño servidor de Node.js:

```js title="server.js"
import { createServer } from "node:http";

const port = process.env.PORT ?? 3000;

createServer((request, response) => {
  response.end(`Hello from ${process.env.HOSTNAME}\n`);
}).listen(port, () => console.log(`Listening on ${port}`));
```

Y este es un Dockerfile que lo empaqueta:

```dockerfile title="Dockerfile"
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

| Instrucción | Para qué sirve |
| --- | --- |
| `FROM` | La imagen de la que se parte |
| `WORKDIR` | La carpeta en la que se ejecutan las instrucciones siguientes |
| `COPY` | Copiar archivos de tu proyecto a la imagen |
| `RUN` | Ejecutar un comando *durante la construcción* y conservar el resultado |
| `USER` | Dejar de ejecutar como root |
| `EXPOSE` | Documentar el puerto; no lo publica |
| `CMD` | El comando que se ejecuta *cuando se inicia un contenedor* |

Constrúyela y ejecútala:

```bash
docker build --tag hello-server .
docker run --rm --publish 3000:3000 hello-server
```

## Por qué importa el orden

Cada instrucción produce una **capa**, y Docker reutiliza una capa cuando no ha cambiado nada de lo que depende. En cuanto una capa cambia, se reconstruyen esa y todas las posteriores.

Por eso las dependencias se copian y se instalan *antes* que el código fuente:

```dockerfile title="Slow: any edit reinstalls everything" {1,2}
COPY . .
RUN npm ci --omit=dev
```

```dockerfile title="Fast: npm ci only reruns when the dependencies change" {1,2}
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
```

## Deja fuera los archivos que sobran

`COPY . .` lo copia todo, incluidos los secretos y la carpeta `node_modules` de tu propia máquina. Indica en una lista lo que debe quedar fuera:

```text title=".dockerignore"
node_modules
.git
.env
*.log
```

> [!CAUTION]
> Nunca pongas contraseñas ni claves de API en un Dockerfile. Cualquiera que tenga la imagen puede leer sus capas, aunque una instrucción posterior borre el archivo. Pasa los secretos al iniciar el contenedor.

## Construir por etapas

Los compiladores y las herramientas de prueba hacen falta para *construir* una aplicación, no para ejecutarla. Una construcción en varias etapas (multi-stage) los usa en una etapa y copia solo el resultado a la siguiente:

```dockerfile title="Dockerfile"
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
```

La imagen final contiene nginx y los archivos ya construidos. Node.js, el código fuente y todas las dependencias de desarrollo se quedan atrás.

## Pruébalo tú

1. Construye `hello-server` dos veces seguidas. ¿Qué pasos aparecen marcados como `CACHED`?
2. Cambia el saludo en `server.js` y construye de nuevo. ¿Qué se reconstruye ahora?
3. Mueve `COPY . .` encima de `RUN npm ci` y repite. Compara los tiempos.
