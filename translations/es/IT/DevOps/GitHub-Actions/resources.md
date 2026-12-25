---
translationOf: e59281fa6826
title: Para seguir leyendo
---

# Para seguir leyendo

## Documentación oficial

- [Documentación de GitHub Actions](https://docs.github.com/actions): la referencia de todo lo que aparece en este curso.
- [Sintaxis de los flujos de trabajo](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax): todas las claves que acepta un archivo de flujo de trabajo.
- [Eventos que activan flujos de trabajo](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows): cada evento, con los valores de `GITHUB_SHA` y `GITHUB_REF` que define.
- [Contextos](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts): qué puedes leer dentro de `${{ }}`, y dónde.
- [Trabajar con el registro de contenedores](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry): publicar, descargar y compartir imágenes en `ghcr.io`.
- [Gestionar entornos](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments): revisores, temporizadores de espera y reglas de despliegue.

## Seguridad

- [Referencia de uso seguro](https://docs.github.com/en/actions/reference/security/secure-use): la lista de buenas prácticas para flujos de trabajo del propio GitHub.
- [Usar pull_request_target de forma segura](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target): cuándo es seguro este disparador y cómo puede salir mal.
- [Cómo evitar las pwn requests](https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/) y [las entradas que no son de confianza](https://securitylab.github.com/resources/github-actions-untrusted-input/): dos artículos del GitHub Security Lab que explican ataques reales.
- [Archivos de bloqueo de dependencias de flujos de trabajo](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles): fija todas las acciones, incluidas las que usan tus acciones.

## Herramientas

- [actionlint](https://github.com/rhysd/actionlint): comprueba los archivos de flujo de trabajo, las expresiones y los scripts integrados antes de hacer push.
- [docker/build-push-action](https://github.com/docker/build-push-action) y [docker/metadata-action](https://github.com/docker/metadata-action): todas las opciones para construir, guardar en caché y etiquetar imágenes.
- [Flujos de trabajo de inicio](https://github.com/actions/starter-workflows): las plantillas que GitHub propone para muchos lenguajes, un buen punto de partida para un flujo de trabajo nuevo.
