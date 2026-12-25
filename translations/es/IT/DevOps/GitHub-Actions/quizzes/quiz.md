---
translationOf: 3f7c9f53c01a
title: Comprueba lo que has entendido
description: Cinco preguntas sobre flujos de trabajo, jobs, la caché y la matriz.
---

## Question 1

¿Dónde busca GitHub los flujos de trabajo de un repositorio?

- [ ] En un archivo `workflow.yml` en la raíz del repositorio
- [ ] En la pestaña **Actions**, donde se escriben
- [x] En archivos YAML dentro de la carpeta `.github/workflows/`
- [ ] En la sección `scripts` de `package.json`

Explanation: Cada archivo `.yml` o `.yaml` de `.github/workflows/` es un flujo de trabajo. Como los archivos viven en el repositorio, se revisan, se versionan y tienen ramas igual que el resto de tu código. La pestaña **Actions** solo muestra las ejecuciones.

## Question 2

¿Cuáles de estas afirmaciones son ciertas?

- [x] Los pasos de un job se ejecutan uno tras otro
- [x] Los jobs se ejecutan a la vez, salvo que uno necesite a otro con `needs`
- [ ] Cada paso se ejecuta en una máquina virtual nueva
- [ ] Un mismo paso puede tener `uses:` y `run:` a la vez

Explanation: Se inicia un runner nuevo para cada **job**, no para cada paso, así que los pasos de un job comparten sus archivos. Un paso o bien ejecuta una acción con `uses:`, o bien ejecuta comandos con `run:`, nunca las dos cosas.

## Question 3

El flujo de trabajo usa `actions/setup-node` con `cache: npm`. ¿Qué se restaura al principio de la siguiente ejecución?

- [ ] La carpeta `node_modules`, para poder saltarse `npm ci`
- [x] La caché de descargas de npm, para que `npm ci` instale sin volver a descargar los paquetes
- [ ] Los resultados de la ejecución anterior de las pruebas

Explanation: `setup-node` guarda en caché la carpeta donde npm conserva los paquetes descargados, con una clave basada en un hash de `package-lock.json`. `npm ci` se sigue ejecutando y construye `node_modules` desde cero, pero a partir de archivos que ya están en el runner.

## Question 4

¿Cuántos jobs inicia esta matriz?

```yaml
strategy:
  matrix:
    node-version: [24, 26]
    os: [ubuntu-latest, windows-latest]
```

- [ ] 2
- [x] 4
- [ ] 1, que ejecuta todas las combinaciones por turnos

Explanation: Una matriz crea un job por cada combinación de sus valores: dos versiones en dos sistemas dan cuatro jobs, que se ejecutan en paralelo.

## Question 5

El job `test` tiene `needs: format`, y el job `format` falla. ¿Qué pasa con `test`?

- [ ] Se ejecuta de todos modos, porque sus propios pasos no han fallado
- [ ] Espera hasta que alguien vuelva a ejecutar `format`
- [x] Se omite

Explanation: `needs` significa «solo después de que este job haya salido bien». Cuando falla el job del que depende, el job dependiente se omite y la ejecución se marca como fallida. Si después vuelves a ejecutar los jobs fallidos, se inician los dos de nuevo.
