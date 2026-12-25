---
translationOf: b3cdf3ebdc30
title: Probar cada cambio
description: Ejecuta la comprobación de formato y las pruebas con cada push y cada pull request, en varias versiones de Node.js, sin descargar las dependencias cada vez.
---

# Probar cada cambio

Un flujo de trabajo que saluda demuestra que la instalación funciona. Ahora haz que se gane su sitio: cada push a `main` y cada pull request deben demostrar que el código tiene el formato correcto y que las pruebas pasan.

## El proyecto

Vas a probar el saludo del servidor de Fundamentos de Docker, que ahora está en una función propia. Añade estos archivos a tu repositorio:

```js title="greet.js"
export function greet(name = "world") {
  return `Hello, ${name}!`;
}
```

```js title="greet.test.js"
import { test } from "node:test";
import assert from "node:assert/strict";
import { greet } from "./greet.js";

test("greets someone by name, or the world", () => {
  assert.equal(greet("Amira"), "Hello, Amira!");
  assert.equal(greet(), "Hello, world!");
});
```

```json title="package.json"
{
  "name": "hello-server",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test",
    "format": "prettier --check ."
  },
  "devDependencies": {
    "prettier": "^3.10.3"
  }
}
```

`node --test` es el ejecutor de pruebas que trae Node.js, y [Prettier](https://prettier.io/) comprueba que todos los archivos, incluidos los flujos de trabajo, tienen el mismo formato. Añade un `.gitignore` que contenga la línea `node_modules`, y ejecuta las dos cosas en tu máquina antes de automatizarlas. `npm install` también crea `package-lock.json`, que registra la versión exacta de cada dependencia: haz commit de él junto con el resto, porque el flujo de trabajo lo necesita.

```bash
npm install && npm test && npm run format
```

## El flujo de trabajo

```yaml title=".github/workflows/ci.yml"
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  format:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run format

  test:
    needs: format
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [24, 26]
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ matrix.node-version }}
          cache: npm
      - run: npm ci
      - run: npm test
```

Los disparadores cubren las dos formas en que el código llega a `main`. Los push se limitan a `main` porque, si no, una rama con un pull request abierto se probaría dos veces con cada push.

`actions/setup-node` instala la versión de Node.js que le pidas. El runner ya trae una, pero la elige GitHub, y una actualización que no habías planeado nunca debería ser lo que ponga tus comprobaciones en rojo. `with:` pasa entradas a una acción, igual que los argumentos pasan valores a una función.

`npm ci` es el comando de instalación pensado para máquinas. Instala exactamente lo que dice el archivo de bloqueo, en un `node_modules` vacío, y se detiene con un error si `package.json` y el archivo de bloqueo no coinciden.

Los jobs se ejecutan a la vez, salvo que uno necesite a otro con `needs`. Aquí `test` espera a `format`, y se omite si `format` falla: no tiene sentido pagar minutos de pruebas cuando ya ha fallado una comprobación de unos segundos.

## Las dependencias en caché

`cache: npm` hace que `setup-node` guarde la caché de descargas de npm al final de un job y la restaure al principio del siguiente. La clave de la caché incluye un hash de `package-lock.json`, así que cambiar una dependencia empieza una caché nueva. `node_modules` no se guarda en caché: `npm ci` lo sigue construyendo, pero a partir de archivos que ya están en el runner en lugar de descargarlos de la red. Los pull requests pueden restaurar las cachés creadas en `main`, y GitHub elimina las cachés que nadie ha usado en 7 días. Como cualquiera que pueda abrir un pull request puede leerlas, nunca escribas un token ni una contraseña en una carpeta que se guarde en caché.

## Un job, varias versiones

`strategy.matrix` ejecuta el mismo job una vez por cada valor. Con `node-version: [24, 26]` hay dos jobs de pruebas, `test (24)` y `test (26)`, que se ejecutan en paralelo. `${{ matrix.node-version }}` es una **expresión**: GitHub la sustituye por el valor del job actual antes de que se ejecute el paso. Cada clave adicional multiplica los jobs, así que añadir `os: [ubuntu-latest, windows-latest]` daría cuatro.

De forma predeterminada, una matriz **falla rápido** (fail fast): en cuanto falla uno de sus jobs, GitHub cancela los demás. Así se ahorra tiempo, pero no se ve si el problema afecta a todas las versiones. Añade `fail-fast: false` bajo `strategy` cuando quieras todos los resultados.

## Haz obligatorias las comprobaciones

Una cruz roja no impide fusionar. Abre **Settings > Rules > Rulesets**, crea un ruleset de rama para `main`, activa **Require status checks to pass** y añade `format`, `test (24)` y `test (26)`. A partir de entonces, un pull request solo se puede fusionar cuando las tres comprobaciones están en verde.

## Pruébalo tú

1. En una rama nueva, cambia el saludo esperado en la prueba, abre un pull request y observa cómo falla la comprobación. Corrígelo y vuelve a hacer push.
2. Sangra la línea `return` de `greet.js` con cuatro espacios en lugar de dos. ¿Qué job falla, y qué pasa con los jobs de pruebas?
3. Añade `22` a la matriz. ¿Cuántos jobs de pruebas se ejecutan ahora, y pasan todos?

Cuando termines, comprueba lo que recuerdas con el [cuestionario](../quizzes/quiz.md).

Siguiente: [secretos y seguridad](03-secrets-and-security.md).
