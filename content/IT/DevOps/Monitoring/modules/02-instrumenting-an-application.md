---
title: Instrumenting an application
description: Add a counter and a histogram to a small Node.js app, publish them, and keep the number of series under control.
---

# Instrumenting an application

An exporter can tell you that the CPU is busy. Only your own code knows how many orders it took, or how long the checkout page needed to answer. Adding measurements to your code is called **instrumenting** it. Every popular language has a Prometheus client library that keeps the numbers in memory and serves the `/metrics` page for you.

## A small app to watch

The app lives in an `app` folder next to `compose.yaml` and needs one library, `prom-client`. Run these commands in the `monitoring` folder: they create `app`, and let a Node.js container write a `package.json` and a `package-lock.json` into it. `--user` makes the files yours rather than root's.

```bash
mkdir app
docker run --rm --user "$(id -u):$(id -g)" --volume "$PWD/app:/app" --workdir /app node:24-alpine npm install --package-lock-only --save-exact prom-client@15.1.3
```

Then add the code and a Dockerfile:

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

Each request takes up to half a second, and one in ten fails, which gives you something to watch. The app publishes three kinds of metric:

- `http_requests_total` is a **counter**: a number that only goes up, and starts again at 0 when the program restarts. Counter names end in `_total`, and the `code` label keeps one count per status code. A count since the start may look less useful than "requests per second", but it loses nothing when a scrape fails. Prometheus works out the rate when you query.
- `http_request_duration_seconds` is a **histogram**. It sorts every duration into **buckets**, here from 50 milliseconds to one second, so that you can later ask how slow the slowest requests were. Its name ends in its unit, in seconds rather than milliseconds, as Prometheus names should.
- `collectDefaultMetrics()` adds metrics about the process itself. Several of them, such as the memory in use, are **gauges**: values that go up and down.

## Add it to the stack

Add the service to `compose.yaml`, and a third job to `prometheus/prometheus.yml`:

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

`labels` adds `env="dev"` to every series of this target, which helps to tell environments apart. Build and start the app with `docker compose up --detach --build`, and run `docker compose restart prometheus`. Then open a second terminal and send requests in a loop. Leave it running during the next lessons, and stop it with Ctrl+C when you are done:

```bash
while true; do curl --silent --output /dev/null http://localhost:8080/; done
```

After a minute, look at the counter on the app's metrics page. The histogram is there too, as several series whose names end in `_bucket`, `_sum` and `_count`, and the next lesson shows how to read them.

```bash
curl --silent http://localhost:8080/metrics | grep ^http_requests_total
```

```text
http_requests_total{code="200"} 234
http_requests_total{code="500"} 32
```

## Labels and cardinality

Every combination of label values is a separate time series, with its own memory and disk space in Prometheus. A label for the status code is fine, because there are only a few codes. A label with the requested URL is not: every bot that tried a random address would create a new series, and Prometheus would slowly fill up.

> [!CAUTION]
> Never put user IDs, e-mail addresses, full URLs or other unbounded values in labels. This **cardinality explosion** is the most common way to overload Prometheus. Keep such details in logs.

## Try it yourself

1. Query `process_resident_memory_bytes` in Prometheus. How many series are there, and which label tells them apart?
2. Add a gauge called `http_requests_in_progress`. Call its `inc()` when a request starts and `dec()` when it ends, rebuild the app, and find the gauge on the query page.
3. You want to count requests per page. Why is `request.url` a bad value for a `route` label, and what could you use instead?

When you are done, check what you remember with the [quiz](../quizzes/quiz.md).

Next: [query your metrics with PromQL](03-querying-with-promql.md).
