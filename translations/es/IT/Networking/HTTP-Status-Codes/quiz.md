---
translationOf: 56c5142a66fc
title: Códigos de estado HTTP
description: ¿Distingues un 401 de un 403? Siete preguntas sacadas del trabajo diario con las API.
duration: 5 minutos
tags: HTTP, Web, API
---

El primer dígito indica la familia: `2xx`, éxito; `3xx`, busca en otro lugar; `4xx`, la culpa es de la solicitud; `5xx`, la culpa es del servidor.

## Question 1

Una solicitud `POST` ha creado un usuario nuevo. ¿Qué código de estado encaja mejor?

- [ ] `200 OK`
- [x] `201 Created`
- [ ] `204 No Content`

Explanation: `201` dice que existe algo nuevo, a ser posible con su dirección en la cabecera `Location`.

## Question 2

La solicitud no incluye ninguna credencial válida. ¿Qué código de estado debería devolver la API?

- [x] `401 Unauthorized`
- [ ] `403 Forbidden`
- [ ] `404 Not Found`

Explanation: A pesar de su nombre, `401` significa *no autenticado*: no sabemos quién eres. `403` significa que lo sabemos y que la respuesta sigue siendo no.

## Question 3

Una página ha cambiado de dirección para siempre. ¿Qué código de estado indica a los navegadores y a los buscadores que usen la nueva dirección a partir de ahora?

- [x] `301 Moved Permanently`
- [ ] `302 Found`
- [ ] `304 Not Modified`

Explanation: `302` es temporal. `304` tiene que ver con la caché: la copia que ya tienes sigue siendo la actual.

## Question 4

¿Cuáles de estos códigos significan que el *cliente* debería cambiar algo antes de volver a intentarlo?

- [x] `400 Bad Request`
- [ ] `500 Internal Server Error`
- [x] `422 Unprocessable Content`
- [ ] `503 Service Unavailable`

Explanation: Los códigos `4xx` señalan a la solicitud. Después de un `5xx`, la misma solicitud puede funcionar más tarde sin ningún cambio.

## Question 5

Una API responde `429`. ¿Qué debería hacer un cliente que se comporta bien?

- [ ] Reintentarlo de inmediato, en un bucle
- [x] Esperar, respetando `Retry-After` si está presente
- [ ] Pedir al usuario que vuelva a iniciar sesión

Explanation: `429 Too Many Requests` es un límite de solicitudes. Reintentar enseguida lo empeora.

## Question 6

Una solicitud falla dentro de tu propio código por una excepción no controlada. ¿Qué código de estado es el honesto?

- [ ] `200` con `{ "error": "..." }`
- [ ] `400 Bad Request`
- [x] `500 Internal Server Error`

Explanation: Los sistemas de supervisión, las cachés y los clientes confían en el código de estado. Un error enviado con `200` es invisible para ellos.

## Question 7

Una API responde `418`. ¿Qué debería hacer el cliente?

- [ ] Reintentarlo más tarde
- [ ] Comprobar el estado del servidor
- [x] Otra cosa

Explanation: `418` significa *«Soy una tetera»* («I’m a teapot»). Puedes leer más en [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/418).
