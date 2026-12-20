---
translationOf: bedf6bf81ae3
title: Construye un acortador de enlaces
description: Un proyecto pequeño con decisiones reales, que abarca una API, una base de datos, redirecciones y abusos.
duration: 1 o 2 fines de semana
tags: Web, API, SQL, Proyecto
prerequisites:
  - Un lenguaje de backend en el que puedas escribir una API pequeña
  - SQL básico
---

# Construye un acortador de enlaces

Convierte `https://example.com/a/very/long/address` en `sho.rt/x7Kq2`. Parece trivial, y por eso es un buen proyecto: la primera versión se hace en una tarde, y las preguntas interesantes empiezan justo después.

## Qué vas a construir

| Solicitud | Respuesta |
| --- | --- |
| `POST /links` con `{ "url": "..." }` | `201` con el código corto |
| `GET /:code` | Una redirección a la dirección original |
| `GET /links/:code/stats` | El número de visitas |

Usa el lenguaje y la base de datos que quieras.

## Etapa 1: funciona

Guarda los enlaces en una sola tabla:

```sql
CREATE TABLE links (
    code       TEXT PRIMARY KEY,
    url        TEXT NOT NULL,
    visits     INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

**Está terminado cuando** puedes crear un enlace con `curl`, abrirlo en un navegador y llegar al lugar correcto.

## Etapa 2: rechaza las entradas incorrectas

- Acepta solo direcciones `http:` y `https:`. ¿Qué podría salir mal con `javascript:`?
- Devuelve `400` con un mensaje útil si la entrada no es válida, y `404` si el código no existe.
- Limita la longitud de la dirección.

**Está terminado cuando** todas las solicitudes incorrectas que se te ocurren reciben una respuesta clara y ninguna hace caer el servidor.

## Etapa 3: los códigos son buenos

Con 62 caracteres (`a-z`, `A-Z`, `0-9`) y $n$ posiciones hay $62^n$ códigos. Para $n = 6$ son unos 57 mil millones.

Aun así, los códigos aleatorios pueden colisionar mucho antes de agotarse. Deja que decida la base de datos: inserta y, si la clave primaria ya existe, inténtalo de nuevo.

> [!IMPORTANT]
> No compruebes primero si existe el código para insertarlo después. Dos solicitudes pueden pasar la comprobación en el mismo momento.

**Está terminado cuando** has forzado una colisión en una prueba y la API la ha resuelto.

## Etapa 4: contar las visitas

```sql
UPDATE links SET visits = visits + 1 WHERE code = $1 RETURNING url;
```

¿Por qué es mejor que leer el número, sumarle uno y volver a escribirlo? Después, fíjate en tu redirección. Con un `301`, los navegadores recuerdan el destino y dejan de preguntarte. ¿Qué código de estado necesitas si deben contar todas las visitas?

**Está terminado cuando** cien solicitudes en paralelo suman exactamente cien visitas.

## Para ir más lejos

- Enlaces que caducan
- Códigos personalizados, con una lista de palabras reservadas
- Un límite de solicitudes por dirección IP
- Empaquetarlo con [Docker Compose](../../DevOps/Docker/modules/04-docker-compose.md)

## Preguntas para responder en tu README

1. ¿Por qué elegiste esta base de datos?
2. ¿Qué ocurre si alguien acorta un enlace a tu propio acortador?
3. ¿Qué fallaría primero con mil veces más tráfico?
