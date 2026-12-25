---
translationOf: 9587e9992f0f
title: CI/CD con GitHub Actions
description: Prueba automáticamente cada cambio y publica una imagen de Docker de tu aplicación cuando pasen las pruebas.
duration: 4 horas
tags:
  - GitHub Actions
  - CI/CD
  - DevOps
objectives:
  - Explicar qué son la integración y la entrega continuas, y escribir un flujo de trabajo desde cero
  - Probar cada push y cada pull request en varias versiones de Node.js, con las dependencias en caché
  - Proteger los secretos, limitar lo que puede hacer el GITHUB_TOKEN y reconocer una inyección de scripts
  - Publicar una imagen de Docker en GitHub Container Registry y desplegarla después de una aprobación
prerequisites:
  - Manejo básico de Git (commit, branch, push) y una cuenta de GitHub
  - Node.js 24 o posterior en tu equipo, para ejecutar el proyecto de ejemplo
  - El curso Fundamentos de Docker, o una experiencia equivalente, para las dos últimas lecciones
---

# CI/CD con GitHub Actions

Casi todos los equipos han fusionado alguna vez un cambio que rompió la rama principal. Nadie lo hizo a propósito: alguien olvidó ejecutar las pruebas, o las ejecutó con una versión del lenguaje distinta de la que usa el servidor.

GitHub Actions acaba con los olvidos. Describes las comprobaciones una sola vez, en un archivo junto a tu código, y GitHub las ejecuta en una máquina limpia con cada push y cada pull request. Cuando pasan, el mismo archivo puede empaquetar tu aplicación y entregarla.

## Cómo funciona este curso

Vas a construir un único flujo de trabajo, pieza a pieza, para el pequeño servidor de Node.js de [Fundamentos de Docker](../Docker/course.md). Al final, comprobará el formato, ejecutará las pruebas en dos versiones de Node.js, publicará una imagen de Docker y desplegará una versión en cuanto alguien la apruebe.

Para seguir el curso, crea un repositorio **público** nuevo en GitHub. Los runners estándar son gratuitos para los repositorios públicos, y todas las funciones que se usan aquí están disponibles para ellos en el plan gratuito.

| Parte | Qué harás |
| --- | --- |
| [Qué es CI/CD](modules/01-what-is-ci-cd.md) | Escribir tu primer flujo de trabajo y leer sus logs |
| [Probar cada cambio](modules/02-testing-every-change.md) | Ejecutar las pruebas con cada push y cada pull request, en varias versiones de Node.js |
| [Secretos y seguridad](modules/03-secrets-and-security.md) | Usar secretos, limitar el token y mantener fuera de tus scripts el texto que no es de confianza |
| [Publicar una imagen](modules/04-publishing-an-image.md) | Publicar una imagen de Docker en GitHub Container Registry cuando pasen las pruebas |
| [Desplegar una versión](modules/05-deploying-a-release.md) | Conservar los informes de pruebas, evitar ejecuciones que se solapen y desplegar solo tras una aprobación |

## La visión general

Algo ocurre en tu repositorio: un push, un pull request, un clic en un botón. Eso es un **evento**. GitHub busca en `.github/workflows/` los **flujos de trabajo** que esperan ese evento, e inicia una **ejecución** de cada uno. Un flujo de trabajo está formado por **jobs**, y cada job ejecuta sus **pasos** uno tras otro en su propio **runner**, una máquina virtual que solo existe para ese job.

Este es el flujo de trabajo que tendrás al final del curso. Cada caja es un job:

```mermaid
flowchart LR
    Event["Push o pull request"] --> Format["format"]
    Format --> Test24["test (24)"]
    Format --> Test26["test (26)"]
    Test24 --> Image["image: publicar en ghcr.io"]
    Test26 --> Image
    Image --> Approval{"¿Aprobado?"}
    Approval -- sí --> Deploy["deploy"]
```

Todos los pull requests pasan por `format` y por los dos jobs `test`, y el resultado vuelve al pull request como una marca de verificación verde o una cruz roja. Solo los push a `main` y las etiquetas de versión siguen adelante hasta publicar una imagen, y solo las etiquetas de versión se despliegan, después de que una persona las haya aprobado.

> [!TIP]
> Los flujos de trabajo se escriben en YAML, donde una sangría equivocada cambia el significado. La primera lección muestra cómo comprobar un archivo en tu propia máquina antes de hacer push.
