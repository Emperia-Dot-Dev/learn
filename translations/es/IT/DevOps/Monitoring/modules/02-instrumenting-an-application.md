---
translationOf: 582e144dff81
title: Instrumentar una aplicación
description: Añade un contador y un histograma a una pequeña aplicación de Node.js, publícalos y mantén bajo control el número de series.
---

# Instrumentar una aplicación

Un exporter puede decirte que la CPU está ocupada. Solo tu propio código sabe cuántos pedidos ha recibido, o cuánto ha tardado en responder la página de pago. Añadir mediciones a tu código se llama **instrumentarlo**. Todos los lenguajes populares tienen una biblioteca cliente de Prometheus que guarda los números en memoria y sirve la página `/metrics` por ti.

## Una pequeña aplicación que vigilar

La aplicación vive en una carpeta `app` junto a `compose.yaml` y necesita una biblioteca, `prom-client`. Ejecuta estos comandos en la carpeta `monitoring`: crean `app` y dejan que un contenedor de Node.js escriba en ella un `package.json` y un `package-lock.json`. `--user` hace que los archivos sean tuyos y no de root.

```bash
mkdir app
docker run --rm --user "$(id -u):$(id -g)" --volume "$PWD/app:/app" --workdir /app node:24-alpine npm install --package-lock-only --save-exact prom-client@15.1.3
```

Después añade el código y un Dockerfile:

```js title="app/server.js"
const { createServer } = require("node:http");
const client = require("prom-client");

client.collectDefaultMetrics(); // memory, CPU and event loop of this process
const requests = new client.Counter({
  name: "http_requests_total",
  help: "HTTP requests answered, by status code",
  labelNames: ["code"],
});
const duration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Time taken to answer HTTP requests",
  buckets: [0.05, 0.1, 0.25, 0.5, 1],
});

createServer(async (request, response) => {
  if (request.url === "/metrics") {
    response.setHeader("Content-Type", client.register.contentType);
    return response.end(await client.register.metrics());
  }
  const stop = duration.startTimer();
  await new Promise((resolve) => setTimeout(resolve, Math.random() * 500)); // "work"
  const code = Math.random() < 0.1 ? 500 : 200; // one request in ten fails
  response.writeHead(code).end(`${code}\n`);
  requests.inc({ code });
  stop();
}).listen(8080, () => console.log("Listening on port 8080"));
```

```dockerfile title="app/Dockerfile"
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js ./
USER node
EXPOSE 8080
CMD ["node", "server.js"]
```

Cada solicitud tarda hasta medio segundo, y una de cada diez falla, así que tienes algo que observar. La aplicación publica tres tipos de métrica:

- `http_requests_total` es un **contador**: un número que solo sube, y que vuelve a empezar en 0 cuando el programa se reinicia. Los nombres de los contadores terminan en `_total`, y la etiqueta `code` lleva una cuenta por cada código de estado. Una cuenta desde el arranque puede parecer menos útil que «solicitudes por segundo», pero no pierde nada cuando falla una recopilación. Prometheus calcula la tasa cuando haces la consulta.
- `http_request_duration_seconds` es un **histograma**. Clasifica cada duración en **buckets**, aquí de 50 milisegundos a un segundo, para que después puedas preguntar cuánto tardaron las solicitudes más lentas. Su nombre termina con su unidad, en segundos y no en milisegundos, como deben hacer los nombres de Prometheus.
- `collectDefaultMetrics()` añade métricas sobre el propio proceso. Varias de ellas, como la memoria en uso, son **gauges**: valores que suben y bajan.

## Añádela al conjunto

Añade el servicio a `compose.yaml`, y un tercer job a `prometheus/prometheus.yml`:

```yaml title="compose.yaml"
  app:
    build: ./app
    ports:
      - "127.0.0.1:8080:8080"
```

```yaml title="prometheus/prometheus.yml"
  - job_name: app
    static_configs:
      - targets: ["app:8080"]
        labels:
          env: dev
```

`labels` añade `env="dev"` a todas las series de este target, lo que ayuda a distinguir los entornos. Construye e inicia la aplicación con `docker compose up --detach --build`, y ejecuta `docker compose restart prometheus`. Después abre una segunda terminal y envía solicitudes en bucle. Déjalo en marcha durante las próximas lecciones, y detenlo con Ctrl+C cuando termines:

```bash
while true; do curl --silent --output /dev/null http://localhost:8080/; done
```

Al cabo de un minuto, mira el contador en la página de métricas de la aplicación. El histograma también está ahí, como varias series cuyos nombres terminan en `_bucket`, `_sum` y `_count`; la siguiente lección muestra cómo leerlas.

```bash
curl --silent http://localhost:8080/metrics | grep ^http_requests_total
```

```text
http_requests_total{code="200"} 234
http_requests_total{code="500"} 32
```

## Etiquetas y cardinalidad

Cada combinación de valores de etiquetas es una serie temporal distinta, con su propia memoria y su propio espacio en disco en Prometheus. Una etiqueta para el código de estado está bien, porque solo hay unos pocos códigos. Una etiqueta con la URL solicitada no lo está: cada bot que probara una dirección al azar crearía una serie nueva, y Prometheus se iría llenando poco a poco.

> [!CAUTION]
> Nunca pongas en las etiquetas identificadores de usuario, direcciones de correo, URL completas ni otros valores sin límite. Esta **explosión de cardinalidad** es la forma más habitual de sobrecargar Prometheus. Guarda esos detalles en los logs.

## Pruébalo tú

1. Consulta `process_resident_memory_bytes` en Prometheus. ¿Cuántas series hay, y qué etiqueta las distingue?
2. Añade un gauge llamado `http_requests_in_progress`. Llama a su `inc()` cuando empieza una solicitud y a `dec()` cuando termina, vuelve a construir la aplicación y busca el gauge en la página de consultas.
3. Quieres contar las solicitudes por página. ¿Por qué `request.url` es un mal valor para una etiqueta `route`, y qué podrías usar en su lugar?

Cuando termines, comprueba lo que recuerdas con el [cuestionario](../quizzes/quiz.md).

Siguiente: [consulta tus métricas con PromQL](03-querying-with-promql.md).
