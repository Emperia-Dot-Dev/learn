---
title: Check your understanding
description: Five questions on metrics, scraping, metric types and labels.
type: quiz
order: 1
---

## Metrics or logs

You want an alert when more than 2% of payments fail. What should the payment service record?

- [x] A counter of payments, with a label for the result
- [ ] A log line for every failed payment, with the customer's ID
- [ ] A trace of every payment

Explanation: "How many, and how many failed?" is a question for metrics. A counter costs the same however many payments there are, and Prometheus can compare it with a threshold every few seconds. Log lines are useful for finding out *why* one payment failed, but counting them means storing and searching text that grows with every payment.

## A target goes down

A target stops answering. What does Prometheus record?

- [ ] Nothing: the target has to report the problem itself
- [x] The value 0 in the `up` series of that target
- [ ] The last values of the target's metrics, until it is back

Explanation: Prometheus pulls, so it notices the failed scrape itself and records the result in `up`. The target's other series are marked as stale and disappear from queries, instead of showing old values as if they were current.

## Scraping another container

In `prometheus/prometheus.yml`, which target lets Prometheus scrape the `node-exporter` service of the same Compose file?

- [ ] `localhost:9100`
- [x] `node-exporter:9100`
- [ ] `http://localhost:9100/metrics`

Explanation: Inside the Prometheus container, `localhost` is Prometheus itself. On the Compose network each service name is a hostname, so the target is the service name and the port. A target has no `http://` and no path: `/metrics` is the default.

## Counter or gauge

Which of these should be counters?

- [x] The number of requests answered since the program started
- [x] The number of bytes sent
- [ ] The memory in use
- [ ] The number of requests being answered right now

Explanation: A counter only goes up, so it suits things that happen. Memory in use and requests in progress also go down again, which makes them gauges, even though the last one is about requests.

## Labels

Which labels on `http_requests_total` could make the number of series explode?

- [x] `user_id`
- [x] `url`, with the path and the query string as requested
- [ ] `code`, the HTTP status code
- [ ] `method`, such as `GET` or `POST`

Explanation: Every distinct combination of label values is a separate series. Status codes and methods have a handful of values. User IDs and raw URLs have no limit, since every user or every bot that tries a new address adds a series. Details like these belong in logs.
