---
translationOf: 9f4a8422e5e5
title: Cuestionario final
description: Dockerfiles, caché y Compose. Termina antes las lecciones.
---

## Orden de las instrucciones

Has cambiado una línea del código fuente. ¿Qué versión evita reinstalar las dependencias?

- [ ] Copiarlo todo y después instalar

  ```dockerfile
  COPY . .
  RUN npm ci
  ```

- [x] Copiar los manifiestos, instalar y después copiar el resto

  ```dockerfile
  COPY package*.json ./
  RUN npm ci
  COPY . .
  ```

Explanation: Un cambio invalida su propia capa y todas las posteriores. En la segunda versión, el código fuente se copia *después* de la instalación, así que la instalación sigue en la caché.

## RUN y CMD

¿Qué diferencia hay entre `RUN` y `CMD`?

- [x] `RUN` se ejecuta al construir la imagen; `CMD`, al iniciar un contenedor
- [ ] `RUN` se ejecuta al iniciar un contenedor; `CMD`, al construir la imagen
- [ ] Son dos formas de escribir la misma instrucción

Explanation: El resultado de `RUN` pasa a formar parte de la imagen. `CMD` solo registra el comando predeterminado.

## Nombres de servicio

En Compose, el servicio `web` necesita la base de datos del servicio `db`, en el puerto predeterminado de PostgreSQL. ¿Qué dirección funciona?

- [ ] `localhost:5432`
- [x] `db:5432`
- [ ] `host:db:5432`

Explanation: El nombre de cada servicio es un nombre de host en la red privada que crea Compose. `localhost` sería el propio contenedor `web`.

## Secretos

¿Cuáles de estas opciones dejan una contraseña a la vista de cualquiera que tenga la imagen?

- [x] `ENV DB_PASSWORD=hunter2` en el Dockerfile
- [x] Copiar `.env` a la imagen y borrarlo en un `RUN` posterior
- [ ] Pasar `--env-file .env` a `docker run`

Explanation: Las capas de una imagen son permanentes. Borrar un archivo después solo lo oculta en la vista final, y la capa que lo añadió se puede seguir leyendo. Los valores que se pasan a `docker run` nunca entran en la imagen.

## Construcción en varias etapas

¿Por qué usar más de un `FROM` en un Dockerfile?

- [ ] Para ejecutar dos contenedores a partir de una imagen
- [x] Para dejar las herramientas de construcción fuera de la imagen final
- [ ] Para ser compatible con varios sistemas operativos a la vez

Explanation: Solo la última etapa se convierte en la imagen. Las anteriores pueden ser tan pesadas como haga falta.
