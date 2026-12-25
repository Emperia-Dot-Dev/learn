---
title: Final quiz
description: PromQL, alerts, Alertmanager and Grafana. Finish the lessons first.
type: quiz
order: 2
---

## Rates and gauges

Prometheus scrapes every 15 seconds. Which of these queries give a meaningful result?

- [x] `rate(http_requests_total[5m])`
- [x] `max_over_time(node_memory_MemAvailable_bytes[1h])`
- [ ] `rate(node_memory_MemAvailable_bytes[5m])`
- [ ] `rate(http_requests_total[15s])`

Explanation: `rate()` is for counters. On a gauge such as free memory, every drop looks like a restart and the result means nothing. Gauges are read as they are, or with the `_over_time` functions. A 15-second range usually holds a single sample, and `rate()` needs at least two, so use a range of at least four scrape intervals.

## Rate, then sum

Which query gives the total number of requests per second, over all series?

- [ ] Sum, then rate

  ```text
  rate(sum(http_requests_total)[5m])
  ```

- [x] Rate, then sum

  ```text
  sum(rate(http_requests_total[5m]))
  ```

Explanation: `rate()` has to see each counter on its own, to notice when one of them starts again at 0. The first query is not even valid PromQL: a range in square brackets can only follow a plain selector.

## An empty percentile

This query returns nothing, with a warning. Why?

```text
histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])))
```

- [ ] The histogram has too few buckets
- [x] `sum` removed the `le` label, which the function needs
- [ ] `histogram_quantile()` only works on gauges

Explanation: `histogram_quantile()` reads the bucket boundaries from the `le` label. A plain `sum` throws all labels away, so write `sum by (le)`. Fewer buckets would make the estimate less precise, but it would still return a result.

## Pending alerts

An alerting rule has `for: 5m`. Its expression is true for three minutes, false at one evaluation, then true again. What happens?

- [ ] The alert fires once the expression has been true for five minutes in total
- [x] The alert becomes inactive, and the five minutes start again
- [ ] The alert fires at once, because it was already pending

Explanation: `for` asks for the condition to hold at every evaluation for the whole duration. One evaluation without a result resets the alert to inactive. That is exactly what keeps short blips from waking anyone up.

## Prometheus and Alertmanager

Which of these does Alertmanager do?

- [x] Put alerts with the same name into one notification
- [x] Send notifications to Slack, email or a pager
- [ ] Evaluate the alerting rules
- [ ] Scrape the targets

Explanation: Prometheus scrapes the targets, evaluates the rules and sends the alerts it finds. Alertmanager never sees a metric: it groups, silences and routes the alerts it receives, and sends the notifications.

## The Grafana data source

Grafana and Prometheus run in the same Compose file, and the data source uses `access: proxy`. Which URL works?

- [ ] `http://localhost:9090`
- [x] `http://prometheus:9090`
- [ ] `http://127.0.0.1:9090`

Explanation: With `access: proxy`, the Grafana server sends the queries from its own container. There, `localhost` and `127.0.0.1` are Grafana itself. The service name reaches Prometheus over the Compose network.
