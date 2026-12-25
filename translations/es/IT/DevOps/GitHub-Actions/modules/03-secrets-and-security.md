---
translationOf: b00d677a38ed
title: Secretos y seguridad
description: Guarda las credenciales de forma segura, da al GITHUB_TOKEN solo el acceso que necesita y mantén fuera de tus scripts de shell el texto que no es de confianza.
---

# Secretos y seguridad

Un flujo de trabajo ejecuta código en una máquina que puede leer tus secretos y, a menudo, escribir en tu repositorio. Cualquiera que pueda cambiar lo que hace ese código obtiene el mismo poder. Esta lección trata de los hábitos que mantienen ese poder en las manos adecuadas.

## Secretos y variables

Algunos valores nunca deben acabar en un commit: contraseñas, claves de API, una dirección de despliegue que lleva un token. Guárdalos en **Settings > Secrets and variables > Actions > New repository secret**. GitHub los cifra, nadie puede volver a leerlos desde la página, y sus valores se sustituyen por `***` en los logs.

Un secreto solo llega a un paso que lo pide. Pásalo con `env:`, y el comando lo lee como cualquier otra variable de entorno:

```yaml
      - name: Trigger a deploy
        env:
          DEPLOY_HOOK_URL: ${{ secrets.DEPLOY_HOOK_URL }}
        run: curl --fail --silent --show-error --request POST "$DEPLOY_HOOK_URL"
```

`--fail` hace que curl termine con un error cuando el servidor responde con un código de error, para que el paso falle en lugar de pasar sin decir nada.

Los ajustes que no son secretos, como la dirección pública de tu sitio, van en la pestaña **Variables** de la misma página. Se pasan de la misma forma, como `${{ vars.APP_URL }}`, y aparecen en los logs tal cual.

De cómo funciona todo esto se derivan unas cuantas reglas:

- Nunca muestres un secreto. El enmascarado busca el valor exacto, así que una parte del valor o una copia codificada aparecen en claro en el log. Por el mismo motivo, guarda un solo valor en cada secreto, en lugar de un bloque de JSON.
- Los flujos de trabajo que inicia un pull request desde un fork no reciben ningún secreto, salvo un `GITHUB_TOKEN` de solo lectura. Un desconocido no puede leerlos cambiando el flujo de trabajo en su pull request.
- Los nombres de los secretos no pueden empezar por `GITHUB_`. Ese prefijo está reservado.

## El GITHUB_TOKEN

Cada job recibe un token sin pedirlo, como `secrets.GITHUB_TOKEN`. Le permite usar la API de GitHub, solo para este repositorio, y caduca cuando termina el job.

Lo que puede hacer el token depende de ajustes que quizá nunca hayas mirado. Un repositorio personal nuevo le da acceso de lectura solo al contenido y a los paquetes, pero un repositorio o una organización pueden estar configurados para darle acceso de escritura a casi todo. No dependas de ninguna de las dos cosas. Indica en el flujo de trabajo lo que necesita:

```yaml title=".github/workflows/ci.yml" {8,9}
name: CI

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  # format and test, as before
```

En cuanto indicas un permiso, todos los que no has indicado pasan a `none`. Un job que necesita más declara sus propios `permissions:`, que entonces sustituyen la lista del flujo de trabajo para ese job. La lección 4 da `packages: write` al único job que publica una imagen, y a ningún otro. Es el principio de **mínimo privilegio**: si alguna vez un paso queda comprometido, el token que se puede robar abre el menor número posible de puertas.

## Entradas que no son de confianza e inyección de scripts

Este paso parece inofensivo. Muestra el título de un pull request:

```yaml
      - run: echo "Checking ${{ github.event.pull_request.title }}"
```

GitHub sustituye `${{ }}` por su valor *antes* de que bash vea el script, y el título lo escribe quien abrió el pull request. Si el título es `Fix typo $(whoami)`, bash recibe esto:

```bash
echo "Checking Fix typo $(whoami)"
```

Bash ejecuta `whoami`. Un atacante no se conformaría con mostrar un nombre de usuario: enviaría tu token o tus secretos a un servidor suyo. Pasa los valores que no son de confianza por una variable de entorno. Así el script nunca cambia, y bash trata el valor como texto:

```yaml
      - env:
          TITLE: ${{ github.event.pull_request.title }}
        run: echo "Checking $TITLE"
```

Considera que no es de confianza todo lo que pueda escribir un desconocido: títulos y descripciones de issues y de pull requests, comentarios, nombres de ramas, mensajes de commit. actionlint detecta la versión insegura:

```text
.github/workflows/title.yml:13:33: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. ...
```

## pull_request y pull_request_target

| | `pull_request` | `pull_request_target` |
| --- | --- | --- |
| El archivo de flujo de trabajo y el código vienen de | El commit de fusión del pull request | La rama predeterminada de tu repositorio |
| Secretos, para pull requests desde forks | Ninguno | Sí |
| `GITHUB_TOKEN`, para forks | Solo lectura | Puede escribir |

`pull_request_target` existe para tareas rutinarias, como poner etiquetas a los pull requests de forks, que necesitan un token con permiso de escritura. Se vuelve peligroso en el momento en que hace checkout del código del pull request y lo ejecuta, aunque solo sea para instalar dependencias. El código del desconocido se ejecuta entonces con tus secretos y con un token que puede escribir. Los ataques de este tipo se conocen como *pwn requests*. Desde la versión 7, `actions/checkout` se niega a hacer checkout del pull request de un fork con este disparador, salvo que pongas `allow-unsafe-pr-checkout: true`. Usa `pull_request` para todo lo que construya o pruebe código.

## Fija las acciones que usas

`uses: actions/checkout@v7` sigue una etiqueta, y una etiqueta se puede mover. Si alguien se hace con el repositorio de una acción, puede hacer que la etiqueta apunte a código nuevo, y tu siguiente ejecución lo ejecutará con tus secretos. Un commit no se puede cambiar, así que fijar su SHA completo cierra esa puerta:

```yaml
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

Git te dice a qué commit apunta una etiqueta:

```console
$ git ls-remote https://github.com/actions/checkout refs/tags/v7.0.1
3d3c42e5aac5ba805825da76410c181273ba90b1	refs/tags/v7.0.1
```

El comentario mantiene la versión legible para las personas, y [Dependabot](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/keeping-your-actions-up-to-date-with-dependabot) puede proponer actualizaciones de las acciones fijadas. En este curso se usan etiquetas para que los ejemplos sean breves. En tus propios repositorios, fija todas las acciones, y sobre todo las de autores menos conocidos.

> [!NOTE]
> GitHub también ofrece [archivos de bloqueo de dependencias de flujos de trabajo](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles), que registran el commit exacto de cada acción que usan tus flujos de trabajo, incluidas las acciones que esas acciones usan a su vez.

## Pruébalo tú

1. Añade `permissions: contents: read` a tu flujo de trabajo de CI y haz push. ¿Siguen pasando los jobs? ¿Por qué?
2. Crea la variable `APP_URL` con el valor `https://example.com`. En un flujo de trabajo que inicies con `workflow_dispatch`, pásala a un paso con `env:` y ejecuta `curl --fail --silent --show-error "$APP_URL"`.
3. Pon el paso `echo` inseguro en un flujo de trabajo y ejecuta actionlint. Corrígelo con `env:` y vuelve a ejecutar actionlint.

Siguiente: [publicar una imagen](04-publishing-an-image.md).
