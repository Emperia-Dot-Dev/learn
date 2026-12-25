---
title: Querying with PromQL
description: Select series, turn counters into rates, add them up, and estimate percentiles from a histogram.
---

# Querying with PromQL

PromQL is the language you use to ask Prometheus questions. Alerting rules and Grafana panels are PromQL queries too, so everything in this lesson comes back in the next two. Type the queries on <http://localhost:9090/query>: the **Table** tab shows the values at this moment, and the **Graph** tab shows them over time. Keep the request loop from the previous lesson running.

## Know your metric type

The type of a metric decides which questions make sense. Three types matter in everyday work. A fourth, the summary, works out percentiles inside the program, but summaries from several instances cannot be combined, so histograms are usually the better choice.

| Type | What it is | Ask it with |
| --- | --- | --- |
| Counter | A number that only goes up, and starts again at 0 after a restart | `rate()` and `increase()` |
| Gauge | A value that goes up and down | The value itself, or `avg_over_time()` and `max_over_time()` |
| Histogram | One counter per bucket of observations | `histogram_quantile()` |

## Select series

```text
http_requests_total{code="500"}
```

```text
http_requests_total{code="500", env="dev", instance="app:8080", job="app"}    120
```

A metric name alone returns every series with that name, and the braces filter them by label. `=` and `!=` compare exactly, `=~` and `!~` with a regular expression: `{code=~"5.."}` matches every 5xx code. The result is an **instant vector**, one value per series at the moment of the query.

## Range vectors

Add a duration in square brackets, `http_requests_total[1m]`, and you get every sample of the last minute for each series instead. With a scrape every 15 seconds that is four samples, for example 967, 1017, 1072 and 1118 requests. A graph cannot draw that, but functions can turn it into one useful number per series.

## Rates for counters

```text
rate(http_requests_total[5m])
```

```text
{code="200", env="dev", instance="app:8080", job="app"}    3.47
{code="500", env="dev", instance="app:8080", job="app"}    0.34
```

`rate()` is the average increase per second over the range: here about 3.5 successful requests and 0.34 failures per second. When a counter drops, `rate()` takes it as a restart and counts on from 0, so restarts do not spoil the result. `increase(http_requests_total[1h])` gives the total increase in the hour instead.

Make the range at least four times the scrape interval. `rate()` needs two samples, and `rate(http_requests_total[15s])` usually has only one, so it returns nothing. `[5m]` is a common choice: long enough to be smooth, short enough to react.

## Gauges as they are

A gauge already means something on its own: `node_memory_MemAvailable_bytes` is the free memory now. To look back over time, use `avg_over_time(node_memory_MemAvailable_bytes[5m])` or `min_over_time(node_memory_MemAvailable_bytes[1h])`.

Do not use `rate()` on a gauge. Every drop looks like a restart to it, and the result is a large, meaningless number. Prometheus adds a note to the result: the metric "might not be a counter".

## Add series up

```text
sum by (code) (rate(http_requests_total[5m]))
```

`sum` adds series together. On its own it returns one series without labels; `by (code)` keeps one sum per status code, and `without (code)` keeps every label except `code`. `avg`, `min`, `max` and `count` work the same way. With these you can compute the error ratio:

```text
sum(rate(http_requests_total{code=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))
```

The answer is about 0.1, because one request in ten fails. Note the order: **rate first, then sum**. `rate()` must see each counter on its own to notice restarts, and `rate(sum(http_requests_total)[5m])` is not even valid PromQL.

## Percentiles from a histogram

Here are the buckets of the app's histogram:

```bash
curl --silent http://localhost:8080/metrics | grep http_request_duration_seconds_bucket
```

```text
http_request_duration_seconds_bucket{le="0.05"} 116
http_request_duration_seconds_bucket{le="0.1"} 232
http_request_duration_seconds_bucket{le="0.25"} 659
http_request_duration_seconds_bucket{le="0.5"} 1289
http_request_duration_seconds_bucket{le="1"} 1289
http_request_duration_seconds_bucket{le="+Inf"} 1289
```

Each bucket counts the requests that took at most `le` seconds ("less than or equal"), so every bucket includes the smaller ones. 659 of the 1,289 requests took a quarter of a second or less, and all of them half a second or less. To estimate the 95th percentile, the time that 95% of requests stay under, take the rate of each bucket, add them up by `le`, and let `histogram_quantile()` read the result:

```text
histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))
```

The answer is about 0.47 seconds. `le` must survive the `sum`, because the function needs the bucket boundaries. The estimate assumes that requests are spread evenly inside a bucket, so it is only as precise as your buckets. The average, `rate(http_request_duration_seconds_sum[5m]) / rate(http_request_duration_seconds_count[5m])`, is about 0.25 seconds here. Averages hide slow requests, which is why latency is usually watched as a percentile.

## Common mistakes

| Mistake | What you see | Fix |
| --- | --- | --- |
| A range shorter than two scrapes | An empty result | Use at least four times the scrape interval |
| `sum` without `le` before `histogram_quantile()` | An empty result, and a warning about `le` | `sum by (le)` |
| `rate()` on a gauge | Large numbers that mean nothing | `avg_over_time()` and friends |
| `sum` before `rate()` | A parse error | Rate first, then sum |

## Try it yourself

1. On the Graph tab, compare `sum(rate(http_requests_total[1m]))` with the same query over `[5m]`. Stop the request loop for two minutes. Which line reacts first, and which is smoother?
2. `node_cpu_seconds_total` counts the seconds each CPU spent in each mode, such as `idle`. Write a query for the share of CPU time in use.
3. Estimate the median latency, the 50th percentile, and compare it with the average.

<details>
<summary>A solution for task 2</summary>

```text
1 - avg(rate(node_cpu_seconds_total{mode="idle"}[5m]))
```

</details>

Next: [turn queries into alerts](04-alerts.md).
