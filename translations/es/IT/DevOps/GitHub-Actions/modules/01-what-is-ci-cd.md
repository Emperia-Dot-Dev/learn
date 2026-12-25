---
translationOf: f6559f4b1b24
title: Qué es CI/CD
description: Por qué los equipos automatizan sus comprobaciones, cómo se monta un flujo de trabajo y cómo ejecutar el primero.
---

# Qué es CI/CD

La **integración continua** (CI) consiste en fusionar cambios pequeños a menudo y comprobar cada uno de ellos automáticamente. Un cambio que rompe el proyecto se detecta en minutos, cuando su autor todavía lo recuerda, y no una semana después en la máquina de otra persona.

La **entrega continua** (CD) va un paso más allá: cada cambio que pasa las comprobaciones se empaqueta y queda listo para publicarse, de modo que publicar se convierte en un paso pequeño y rutinario. El **despliegue continuo** elimina también ese último paso, y cada cambio que pasa las comprobaciones llega a producción por sí solo.

Las dos se basan en la misma idea. Una máquina hace el trabajo repetitivo, siempre de la misma manera, y las personas revisan el resultado.

## Las partes de un flujo de trabajo

GitHub Actions lee los archivos de **flujo de trabajo** de la carpeta `.github/workflows/` de tu repositorio. Cada uno es un archivo YAML con tres partes principales:

| Clave | Qué indica |
| --- | --- |
| `on` | Qué **eventos** inician el flujo de trabajo: un push, un pull request, una hora programada, un botón |
| `jobs` | El trabajo que hay que hacer. Los jobs se ejecutan a la vez, salvo que indiques lo contrario |
| `steps` | Los comandos de un job, que se ejecutan en orden |

Cada job recibe su propio **runner**, una máquina virtual nueva que GitHub inicia para ese job y desecha después. No queda nada de ninguna ejecución anterior, y por eso puedes fiarte de los resultados. También significa que dos jobs no comparten ningún archivo, a menos que se los pases.

Un paso hace una de estas dos cosas:

- `run:` ejecuta comandos de shell en el runner, como harías en una terminal.
- `uses:` ejecuta una **acción**, una pieza de automatización reutilizable que alguien ha publicado. `actions/checkout`, por ejemplo, copia tu repositorio en el runner.

## Tu primer flujo de trabajo

Crea este archivo en tu repositorio, haz commit y haz push:

```yaml title=".github/workflows/hello.yml"
name: Hello

on:
  push:
  workflow_dispatch:

jobs:
  greet:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - name: List the files
        run: ls -la

      - name: Say hello
        run: |
          echo "Hello, $GITHUB_ACTOR."
          echo "This run was started by a $GITHUB_EVENT_NAME event on $GITHUB_REF_NAME."
```

Pieza a pieza:

- `on: push` inicia el flujo de trabajo con cada push, a cualquier rama o etiqueta. `workflow_dispatch` añade un botón **Run workflow**, para que también puedas iniciarlo a mano.
- `greet` es el ID del job. Lo eliges tú, y es el nombre con el que las demás partes del archivo se refieren al job.
- `runs-on: ubuntu-latest` pide un runner de Linux alojado por GitHub. De vez en cuando, GitHub hace que `latest` pase a una versión más reciente de Ubuntu; indica una versión concreta, como `ubuntu-24.04`, cuando necesites que no cambie.
- `actions/checkout@v7` es una acción con su versión. `@v7` significa la última publicación de la versión 7. Sin este paso, la carpeta de trabajo del runner está vacía.
- `name:` pone nombre a un paso en los logs. Los pasos que no lo tienen aparecen con su comando.
- El `|` después de `run:` empieza un script de varias líneas. `GITHUB_ACTOR`, `GITHUB_EVENT_NAME` y `GITHUB_REF_NAME` son variables de entorno que GitHub define en todos los jobs.

Bash ejecuta cada `run:` con `-e`, así que el paso se detiene en el primer comando que falla. Un paso fallido hace fallar su job, y los pasos restantes se omiten.

## Dónde ver el resultado

Abre la pestaña **Actions** de tu repositorio. Tu push ha creado una **ejecución** del flujo de trabajo *Hello*. Haz clic en ella para ver sus jobs, en el job `greet` para ver sus pasos, y en un paso para abrir su log.

De vuelta en la página principal del repositorio, aparece un pequeño icono junto al último commit: una marca de verificación cuando todos los jobs han pasado, y una cruz cuando alguno ha fallado. Cuando un job falla, ábrelo y busca el paso marcado con una cruz: su log termina con el error.

Si usas la [CLI de GitHub](https://cli.github.com/), tienes la misma lista a un comando de distancia en tu terminal:

```bash
gh run list --limit 5
```

## Comprueba un flujo de trabajo antes de hacer push

Un error en un archivo de flujo de trabajo solo aparece después de hacer push, como una ejecución fallida. **actionlint** encuentra la mayoría en tu propia máquina. Ejecútalo con su imagen oficial desde la raíz de tu repositorio:

```bash
docker run --rm --volume "$PWD:/repo" --workdir /repo rhysd/actionlint:latest -color
```

Si no muestra nada, no hay problemas. Escribe `step:` en lugar de `steps:` y te dirá exactamente dónde está el error:

```text
.github/workflows/hello.yml:8:3: "steps" section is missing in job "greet" [syntax-check]
  |
8 |   greet:
  |   ^~~~~~
.github/workflows/hello.yml:10:5: unexpected key "step" for "job" section. expected one of "concurrency", "container", ... [syntax-check]
```

## Pruébalo tú

1. Añade una línea al paso `Say hello` que muestre el commit con `$GITHUB_SHA`. Haz push y busca la línea en el log.
2. Añade un paso que ejecute `exit 1` antes de `Say hello`. ¿Qué pasa con los pasos posteriores, y qué muestra el commit?
3. Quita el paso `actions/checkout` y vuelve a hacer push. ¿Qué muestra ahora `ls -la`, y por qué?

Siguiente: [probar cada push y cada pull request](02-testing-every-change.md).
