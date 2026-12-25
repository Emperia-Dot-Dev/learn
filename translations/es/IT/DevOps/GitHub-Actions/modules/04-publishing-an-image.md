---
translationOf: ffe39ade6d49
title: Publicar una imagen
description: Publica una imagen de Docker en GitHub Container Registry cada vez que pasen las pruebas en main, usando solo el token que GitHub da a cada job.
---

# Publicar una imagen

Hasta ahora, el flujo de trabajo responde a una pregunta: ¿este cambio está bien? La entrega continua plantea la siguiente: ¿dónde está la versión empaquetada que puedo ejecutar? En esta lección, cada push a `main` que pasa las pruebas publica una imagen de Docker del servidor.

## El servidor y su Dockerfile

Añade el servidor de Fundamentos de Docker, que ahora usa la función probada, y el Dockerfile de su lección [Escribir un Dockerfile](../../Docker/modules/03-writing-a-dockerfile.md). Copia también su `.dockerignore`, para que `node_modules` y `.git` se queden fuera de la imagen.

```js title="server.js"
import { createServer } from "node:http";
import { greet } from "./greet.js";

const port = process.env.PORT ?? 3000;

createServer((request, response) => {
  response.end(`${greet(process.env.HOSTNAME)}\n`);
}).listen(port, () => console.log(`Listening on ${port}`));
```

```dockerfile title="Dockerfile"
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

Construye la imagen y ejecútala una vez con `docker build` y `docker run`, como en ese curso. Un Dockerfile que falla en tu máquina también fallará en el runner, solo que más despacio.

## Decide cuándo se ejecuta cada job

Añade las etiquetas de versión a los disparadores. Son para la siguiente lección, pero el job de la imagen ya debe tenerlas en cuenta:

```yaml title=".github/workflows/ci.yml"
on:
  push:
    branches: [main]
    tags: ["v*"]
  pull_request:
```

Cada evento llena el contexto `github` con valores distintos:

| Qué ha pasado | `github.event_name` | `github.ref` |
| --- | --- | --- |
| Un pull request, el número 12 | `pull_request` | `refs/pull/12/merge` |
| Un push a `main` | `push` | `refs/heads/main` |
| Un push de la etiqueta `v1.0.0` | `push` | `refs/tags/v1.0.0` |

Un job con un `if:` solo se ejecuta cuando su condición es verdadera. Los pull requests se deben probar, pero nunca publicar, así que el job de la imagen comprueba `github.event_name == 'push'`. Un job que no se ejecuta se marca como omitido, y eso no hace fallar la ejecución.

## El job de la imagen

Añade este job bajo `jobs:` en `ci.yml`:

```yaml title=".github/workflows/ci.yml"
  image:
    needs: test
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v7
      - uses: docker/setup-buildx-action@v4
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - id: meta
        uses: docker/metadata-action@v6
        with:
          images: ghcr.io/${{ github.repository }}
          tags: |
            type=ref,event=branch
            type=semver,pattern={{version}}
            type=sha
      - uses: docker/build-push-action@v7
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
```

- GitHub Container Registry, `ghcr.io`, acepta el propio `GITHUB_TOKEN` del job, así que no hay ninguna contraseña que crear ni que guardar. El token puede hacer push porque este job pide `packages: write`. `contents: read` se repite porque la lista del job sustituye a la del flujo de trabajo.
- `setup-buildx-action` prepara BuildKit, el sistema de construcción que Docker recomienda para construir en CI.
- `metadata-action` calcula los nombres de la imagen. Un push a `main` da `main` y `sha-` seguido del hash corto del commit. La etiqueta `v1.2.0` da `1.2.0`, `latest` y la etiqueta `sha-`. También escribe el nombre de la imagen en minúsculas, algo que Docker exige y que los nombres de usuario de GitHub no garantizan.
- `id: meta` da nombre al paso, para que un paso posterior pueda leer sus resultados como `steps.meta.outputs.tags`.
- `build-push-action` construye el Dockerfile de `.` y hace push de todas las etiquetas.

Después del primer push a `main`, la imagen aparece en **Packages** en tu perfil, vinculada al repositorio. Comprueba su visibilidad en los ajustes del paquete: cualquiera puede descargar una imagen pública, mientras que una privada exige iniciar sesión.

## Pruébalo tú

1. Haz push a `main` y abre el paquete. ¿Qué etiquetas tiene la imagen?
2. Abre un pull request. ¿Qué jobs se ejecutan y cuáles se omiten?
3. Quita `packages: write` del job de la imagen y haz push a `main`. ¿Qué paso falla ahora, y por qué?

Siguiente: [desplegar una versión](05-deploying-a-release.md).
