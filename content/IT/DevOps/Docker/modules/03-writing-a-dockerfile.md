---
title: Writing a Dockerfile
description: Package your own application into a small image that rebuilds quickly.
---

# Writing a Dockerfile

A **Dockerfile** is a recipe. Each instruction adds to the image, and `docker build` follows them from top to bottom.

## A first version

Here is a small Node.js server:

```js title="server.js"
import { createServer } from "node:http";

const port = process.env.PORT ?? 3000;

createServer((request, response) => {
  response.end(`Hello from ${process.env.HOSTNAME}\n`);
}).listen(port, () => console.log(`Listening on ${port}`));
```

And a Dockerfile that packages it:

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

| Instruction | Purpose |
| --- | --- |
| `FROM` | The image to start from |
| `WORKDIR` | The folder that later instructions run in |
| `COPY` | Bring files from your project into the image |
| `RUN` | Run a command *while building* and keep the result |
| `USER` | Stop running as root |
| `EXPOSE` | Document the port; it does not publish it |
| `CMD` | The command to run *when a container starts* |

Build it and run it:

```bash
docker build --tag hello-server .
docker run --rm --publish 3000:3000 hello-server
```

## Why the order matters

Every instruction produces a **layer**, and Docker reuses a layer when nothing it depends on has changed. As soon as one layer changes, it and everything after it are rebuilt.

That is why the dependencies are copied and installed *before* the source code:

```dockerfile title="Slow: any edit reinstalls everything" {1,2}
COPY . .
RUN npm ci --omit=dev
```

```dockerfile title="Fast: npm ci only reruns when the dependencies change" {1,2}
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
```

## Keep unwanted files out

`COPY . .` copies everything, including secrets and the `node_modules` folder of your own machine. List what to leave out:

```text title=".dockerignore"
node_modules
.git
.env
*.log
```

> [!CAUTION]
> Never put passwords or API keys in a Dockerfile. Layers can be read by anyone who has the image, even if a later instruction deletes the file. Pass secrets when the container starts.

## Build in stages

Compilers and test tools are needed to *build* an application, not to run it. A multi-stage build uses them in one stage and copies only the result into the next:

```dockerfile title="Dockerfile"
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
```

The final image contains nginx and your built files. Node.js, the source and every development dependency stay behind.

## Try it yourself

1. Build `hello-server` twice in a row. Which steps are marked `CACHED`?
2. Change the greeting in `server.js` and build again. What is rebuilt now?
3. Move `COPY . .` above `RUN npm ci` and repeat. Compare the times.
