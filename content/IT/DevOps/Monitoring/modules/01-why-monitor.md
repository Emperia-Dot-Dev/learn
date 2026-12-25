---
title: Why monitor
description: Metrics, logs and traces, how Prometheus collects numbers, and a first Prometheus that watches itself and your machine.
---

# Why monitor

A program can be running and still be broken. It may answer every request with an error, take ten seconds per page, or be an hour away from a full disk. Monitoring means measuring these things all the time, so that a graph or an alert tells you before your users do.

## Metrics, logs and traces

Three kinds of data describe a running system, and each answers a different question:

| | Metrics | Logs | Traces |
| --- | --- | --- | --- |
| What they are | Numbers, measured again and again | A line of text per event | The path of one request through several services |
| They answer | How many? How fast? How full? | What exactly happened here? | Where did this request spend its time? |
| Example | 37 requests per second, 2% failed | `payment 4812 declined: card expired` | 80 ms in the API, 900 ms in the database |

A counter of requests takes the same space whether your application answers ten requests a day or ten thousand a second. That makes metrics cheap enough to keep for months, and fast enough to graph and alert on. Logs and traces are what you read once a metric has told you where to look. Prometheus deals with metrics only. A good first set of metrics is what Google's Site Reliability Engineering book calls the **four golden signals**: **latency** (how long requests take), **traffic** (how many arrive), **errors** (how many fail) and **saturation** (how full the CPU, memory or disk is). The last lesson builds a dashboard with one panel for each.

## Prometheus pulls

Many monitoring tools wait for programs to send them data. Prometheus does the opposite. Each program publishes its current numbers on an HTTP page, usually `/metrics`, and Prometheus fetches that page every few seconds. This is called **scraping**, and each program it scrapes is a **target**.

Pulling has two useful consequences. Prometheus notices when a target is down, because the scrape fails: it records the result of every scrape in a metric called `up`, 1 for success and 0 for failure. And you can see exactly what Prometheus sees, by opening the same page yourself. Only jobs that end within seconds, such as a nightly backup script, need another way: they push to a small server, the Pushgateway, which Prometheus scrapes in turn.

## Run Prometheus

Create a folder called `monitoring` for this course, with two files in it:

```yaml title="compose.yaml"
services:
  prometheus:
    image: prom/prometheus:v3.17.0
    ports:
      - "127.0.0.1:9090:9090"
    volumes:
      - ./prometheus:/etc/prometheus:ro
      - prometheus-data:/prometheus

volumes:
  prometheus-data:
```

```yaml title="prometheus/prometheus.yml"
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ["localhost:9090"]
```

A **job** is a group of targets that do the same thing. The first job is Prometheus itself, which publishes metrics about its own work. Without `scrape_interval`, it would scrape once a minute. Prometheus has no login page, so `127.0.0.1:` publishes the port on your own machine only, not on every network your computer is connected to. The whole `prometheus` folder is mounted rather than the single file, so that the container sees your edits even when your editor saves by replacing the file.

```bash
docker compose up --detach
```

Open <http://localhost:9090/query>, type `up` and press **Execute**. There is one result, `up{instance="localhost:9090", job="prometheus"}`, with the value 1: the last scrape worked.

## Read a metrics page

Look at the page that Prometheus scrapes:

```bash
curl --silent http://localhost:9090/metrics | grep prometheus_http_requests_total
```

```text
# HELP prometheus_http_requests_total Counter of HTTP requests.
# TYPE prometheus_http_requests_total counter
...
prometheus_http_requests_total{code="200",handler="/metrics"} 2
...
```

Each line is a metric name, a set of **labels** in braces, and the current value. Every distinct combination of name and labels is its own **time series**. At each scrape, Prometheus adds one sample, a timestamp and a value, to every series on the page.

## Add an exporter

Most software does not publish this format by itself: not the Linux kernel, not MySQL, not nginx. An **exporter** is a small program that reads the statistics of something else and publishes them as a metrics page. The Prometheus project's **node_exporter** does it for a Linux machine: CPU, memory, disks and network. Add it to `compose.yaml`, under `services:` and next to `prometheus`:

```yaml title="compose.yaml"
  node-exporter:
    image: prom/node-exporter:v1.13.1
    command:
      - --path.rootfs=/host
    pid: host
    volumes:
      - /:/host:ro
```

`pid: host` and the read-only mount of `/` let the exporter see the processes and file systems of the host, and `--path.rootfs` tells it where they are. It has no `ports` section, because only Prometheus needs to reach it. On Docker Desktop, the host is the small Linux virtual machine that runs your containers, so the numbers describe that machine rather than your Mac or PC. Then add a second job at the end of `prometheus/prometheus.yml`:

```yaml title="prometheus/prometheus.yml"
  - job_name: node
    static_configs:
      - targets: ["node-exporter:9100"]
```

The address is the Compose service name and the exporter's port. Inside the Prometheus container, `localhost` is Prometheus itself. Prometheus reads its configuration when it starts, so start the exporter and restart Prometheus. Its data is in the volume, so nothing is lost:

```bash
docker compose up --detach
docker compose restart prometheus
```

Open <http://localhost:9090/targets>, the **Target health** page under **Status**. Both jobs should be **UP**. Query `up` again: there are now two series, told apart by the `job` and `instance` labels that Prometheus adds to everything it scrapes.

## Try it yourself

1. Query `node_memory_MemAvailable_bytes`. How many gigabytes of memory are free on your machine?
2. Change the node target to `localhost:9100` and restart Prometheus. What does the Target health page say, and why? Then put it back.
3. Run `docker compose stop node-exporter`, wait half a minute and query `up`. What changed? Start the exporter again with `docker compose start node-exporter`.

Next: [instrument your own application](02-instrumenting-an-application.md).
