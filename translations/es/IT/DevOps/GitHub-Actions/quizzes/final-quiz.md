---
translationOf: a8c7d5462d5e
title: Cuestionario final
description: Secretos, permisos, publicación y despliegues. Termina antes las lecciones.
---

## Entradas que no son de confianza

Un paso muestra el título de un issue. ¿Qué versión es segura, contenga lo que contenga el título?

- [ ] Poner la expresión entre comillas dobles

  ```yaml
  - run: echo "${{ github.event.issue.title }}"
  ```

- [ ] Poner la expresión entre comillas simples

  ```yaml
  - run: echo '${{ github.event.issue.title }}'
  ```

- [x] Pasar el título por una variable de entorno

  ```yaml
  - env:
      TITLE: ${{ github.event.issue.title }}
    run: echo "$TITLE"
  ```

Explanation: GitHub escribe el valor de `${{ }}` en el script antes de que bash lo lea, así que el título pasa a formar parte del código. Las comillas simples parecen más seguras, pero un título que contenga `'` simplemente las cierra, como en `x'; whoami; echo '`. Solo la variable de entorno mantiene fijo el script y deja el título como simples datos.

## Permisos de un job

El flujo de trabajo pone `permissions: contents: read` al principio. Uno de sus jobs pone `permissions: packages: write`. ¿Qué puede hacer el token de ese job?

- [ ] Leer el contenido y escribir paquetes
- [x] Escribir paquetes; todos los demás permisos son `none`
- [ ] Todo, porque un job puede saltarse las restricciones de su flujo de trabajo

Explanation: Los `permissions:` de un job sustituyen la lista del flujo de trabajo en lugar de sumarse a ella, y todo permiso que no aparece en la lista pasa a ser `none`. Por eso el job de la imagen de este curso vuelve a indicar `contents: read`.

## Pull requests desde forks

Quieres ejecutar las pruebas de todos los pull requests, incluidos los que vienen de forks. ¿Qué disparador debe usar el flujo de trabajo?

- [x] `pull_request`
- [ ] `pull_request_target`, con `actions/checkout` apuntando al pull request
- [ ] `push`, porque los forks hacen push a tu repositorio

Explanation: Para un pull request desde un fork, `pull_request` ejecuta su código sin tus secretos y con un token de solo lectura, que es exactamente lo que debe recibir el código que no es de confianza. `pull_request_target` se ejecuta con tus secretos y con un token que puede escribir, así que ejecutar con él el código de un fork pone las dos cosas en manos de un desconocido.

## Qué eventos publican

Un flujo de trabajo se activa con `push` en `main` y en las etiquetas `v*`, y con `pull_request`. Su job de la imagen tiene `if: github.event_name == 'push'`. ¿Cuáles de estos casos publican una imagen?

- [x] Un push a `main`
- [x] Hacer push de la etiqueta `v1.2.0`
- [ ] Abrir un pull request dirigido a `main`
- [ ] Un push a una rama llamada `feature`

Explanation: Los push a `main` y los de etiquetas de versión tienen el nombre de evento `push`, así que el job se ejecuta. Un pull request es un evento `pull_request`, y el `if:` lo omite. Un push a `feature` no coincide con ningún disparador, así que el flujo de trabajo ni siquiera se inicia.

## Conservar el informe

Una prueba falla, y aun así quieres que se ejecute el paso que sube el informe de pruebas. ¿Qué condición necesita ese paso?

- [ ] Ninguna: todos los pasos de un job se ejecutan siempre
- [ ] `if: ${{ success() }}`
- [x] `if: ${{ !cancelled() }}`

Explanation: Sin condición, un paso solo se ejecuta si todos los anteriores han salido bien, que es también lo que significa `success()`. `!cancelled()` ejecuta el paso también después de un fallo, y solo lo omite cuando se ha cancelado la ejecución.

## Aprobaciones

El job de despliegue usa `environment: production`, que tiene revisores obligatorios y un secreto `DEPLOY_HOOK_URL`. ¿Cuáles de estas afirmaciones son ciertas?

- [x] El job espera hasta que un revisor lo aprueba
- [x] El job solo puede leer `DEPLOY_HOOK_URL` después de la aprobación
- [ ] Todos los jobs del flujo de trabajo pueden leer los secretos del entorno
- [ ] Un pull request que elimine `environment: production` del job puede seguir leyendo `DEPLOY_HOOK_URL`

Explanation: Las reglas de un entorno deben cumplirse antes de que un job que lo usa se envíe a un runner, y sus secretos solo se entregan a ese job. Eliminar `environment:` quita la aprobación, sí, pero también todos los secretos del entorno.
