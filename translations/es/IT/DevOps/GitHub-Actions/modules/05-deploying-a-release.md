---
translationOf: 48cbafc40b86
title: Desplegar una versión
description: Guarda los resultados de cada ejecución, no ejecutes nunca dos despliegues a la vez y pon una aprobación humana antes de producción.
---

# Desplegar una versión

Una imagen publicada todavía no es una aplicación en marcha. En esta última lección, hacer push de una etiqueta de versión despliega la imagen en producción, un despliegue cada vez y solo después de que alguien lo haya aprobado. Antes, asegúrate de que cada ejecución deja resultados que puedas examinar.

## Conserva los informes de pruebas

Los archivos de un runner desaparecen con él. Un **artefacto** es un archivo que un job guarda en la ejecución, para que puedas descargarlo desde la página de resumen de la ejecución. Sustituye el paso `npm test` del job de pruebas por estos dos pasos:

```yaml title=".github/workflows/ci.yml"
      - name: Run the tests
        run: |
          node --test \
            --test-reporter=spec --test-reporter-destination=stdout \
            --test-reporter=junit --test-reporter-destination=junit.xml
      - name: Keep the test report
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v7
        with:
          name: test-report-node-${{ matrix.node-version }}
          path: junit.xml
          retention-days: 14
```

El primer generador de informes escribe en el log como antes, y el segundo crea un archivo XML de JUnit, un formato que muchas herramientas saben leer. Los nombres de los artefactos deben ser únicos dentro de una ejecución, así que cada job de la matriz añade al nombre su versión de Node.js. GitHub conserva los artefactos durante 90 días, salvo que pidas menos.

Normalmente, un paso solo se ejecuta si todos los anteriores han salido bien. El informe importa sobre todo cuando ha fallado una prueba, así que `!cancelled()` lo sube en todos los casos, salvo cuando se cancela la ejecución.

## Una ejecución cada vez

Haz push dos veces seguidas, rápido, y se iniciarán dos ejecuciones en paralelo. En un pull request, la ejecución más antigua se desperdicia, porque su commit ya está desfasado. Dos despliegues a la vez son todavía peores: compiten entre sí, y el más antiguo puede terminar el último. Añade esto en el nivel superior de `ci.yml`, junto a `permissions:`:

```yaml title=".github/workflows/ci.yml"
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
```

Las ejecuciones del mismo **grupo** nunca se ejecutan a la vez. Aquí el grupo combina el nombre del flujo de trabajo con la referencia de Git, así que cada pull request, cada rama y cada etiqueta tiene el suyo. Una ejecución nueva espera a que termine la actual, y si mientras tanto llega una tercera, se cancela la que estaba esperando, ya que solo merece la pena ejecutar la más reciente. En los pull requests, `cancel-in-progress` detiene la ejecución actual de inmediato. En `main` se queda en `false`, para que ninguna ejecución se corte a mitad de la publicación de una imagen.

## Entornos y aprobaciones

Un **entorno** es un destino de despliegue con nombre y con sus propias reglas. En **Settings > Environments > New environment**, crea uno llamado `production` y después:

- En **Required reviewers**, añádete a ti, o a las personas que pueden aprobar un despliegue. Basta con una aprobación.
- En **Deployment branches and tags**, elige **Selected branches and tags** y añade una regla de etiquetas para `v*`, para que nada más pueda desplegar aquí.
- En **Environment secrets**, añade `DEPLOY_HOOK_URL`, y elimínalo de los secretos del repositorio si lo creaste en la lección 3. Solo los jobs que usan el entorno pueden leerlo, y solo cuando se han cumplido sus reglas.

> [!NOTE]
> En los planes Free, Pro y Team de GitHub, los revisores obligatorios solo están disponibles para los repositorios públicos.

## El job de despliegue

Añade este job después de `image`:

```yaml title=".github/workflows/ci.yml"
  deploy:
    needs: image
    if: startsWith(github.ref, 'refs/tags/v')
    runs-on: ubuntu-latest
    environment: production
    concurrency: production
    steps:
      - name: Trigger the deploy
        env:
          DEPLOY_HOOK_URL: ${{ secrets.DEPLOY_HOOK_URL }}
        run: curl --fail --silent --show-error --request POST "$DEPLOY_HOOK_URL"
```

- El `if:` hace que solo se ejecute con las etiquetas que empiezan por `v`. Un push a `main` publica una imagen, pero no despliega nada.
- `environment: production` aplica las reglas del entorno. El job espera hasta que un revisor abre la ejecución y hace clic en **Review deployments** y después en **Approve and deploy**. Solo entonces llegan al job los secretos del entorno.
- `concurrency: production` pone todos los despliegues en un mismo grupo, sea cual sea la etiqueta, para que nunca se solapen dos.
- Muchos servicios de alojamiento te dan un *deploy hook* secreto: una URL que les hace descargar la imagen más reciente y reiniciar la aplicación. Si todavía no tienes dónde desplegar, sustituye el comando por `echo "Deploying $GITHUB_REF_NAME"` mientras practicas.

## Publica una versión

```bash
git tag v1.0.0
git push origin v1.0.0
```

La ejecución prueba el commit etiquetado, publica la imagen como `1.0.0` y `latest`, y se detiene en el job de despliegue hasta que alguien lo aprueba. La página **Deployments** del repositorio muestra cada despliegue, así que siempre puedes ver qué versión salió y cuándo.

Puedes [descargar el flujo de trabajo completo](../ci.yml) que has construido en este curso y compararlo con el tuyo.

## Pruébalo tú

1. Abre un pull request y haz push en él dos veces en pocos segundos. ¿Qué pasa con la primera ejecución?
2. Haz push de la etiqueta `v1.0.0` y aprueba el despliegue. ¿Qué etiquetas tiene ahora la imagen?
3. Haz push de una etiqueta llamada `test-1`. ¿Llega a ejecutarse el flujo de trabajo? ¿Por qué?

Siguiente: [el cuestionario final](../quizzes/final-quiz.md).
