---
title: Alerts
description: Write alerting rules, see why `for` matters, and let Alertmanager decide who hears about an alert.
---

# Alerts

A dashboard only helps while someone is looking at it. An alert comes to you. Prometheus splits the work in two: it evaluates **alerting rules**, PromQL queries that return nothing while all is well, and sends what they find to **Alertmanager**. Alertmanager groups the alerts, holds back the ones you have silenced, and sends notifications.

## Alerting rules

```yaml title="prometheus/alerts.yml"
groups:
  - name: demo
    rules:
      - alert: TargetDown
        expr: up == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "{{ $labels.job }} on {{ $labels.instance }} cannot be scraped"

      - alert: HighErrorRate
        expr: sum(rate(http_requests_total{code=~"5.."}[5m])) / sum(rate(http_requests_total[5m])) > 0.05
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "{{ $value | humanizePercentage }} of requests fail"
```

- `expr` is a PromQL query, and every series it returns becomes an alert. Comparisons filter: `up == 0` returns only the targets that are down, so on a good day it returns nothing.
- `labels` are added to the alert. `severity` is only a convention, but Alertmanager can use it to decide where an alert goes.
- `annotations` are text for the people who receive the alert. `{{ $labels.job }}` and `{{ $value }}` are filled in for each alert, and `humanizePercentage` turns 0.1 into 10%.

`for` decides when an alert starts. While its expression returns nothing, the alert is **inactive**. When the expression starts returning a series, the alert becomes **pending**, and only when it is still true at every evaluation for the whole `for` duration does it become **firing**. Without `for`, a single failed scrape during a restart would page someone at three in the morning. Choose the shortest duration that ignores the blips you do not care about: the longer it is, the later you hear about real problems.

## Load the rules

Replace the `global` section at the top of `prometheus/prometheus.yml` with these lines, and keep `scrape_configs` below them:

```yaml title="prometheus/prometheus.yml"
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - alerts.yml

alerting:
  alertmanagers:
    - static_configs:
        - targets: ["alertmanager:9093"]
```

`evaluation_interval` is how often the rules are checked; without it, once a minute. The path in `rule_files` is relative to the configuration file. Next, add Alertmanager to `compose.yaml`, and give it a configuration of its own:

```yaml title="compose.yaml"
  alertmanager:
    image: prom/alertmanager:v0.35.1
    ports:
      - "127.0.0.1:9093:9093"
    volumes:
      - ./alertmanager:/etc/alertmanager:ro
```

```yaml title="alertmanager/alertmanager.yml"
route:
  receiver: default
  group_by: [alertname]

receivers:
  - name: default
```

Every alert enters at the `route` and goes to a **receiver**. `group_by` puts alerts with the same name into one notification, so that twenty servers going down at once send one message, not twenty. By default, Alertmanager waits 30 seconds for more alerts of a new group before it sends anything, and repeats an unresolved alert every four hours. The `default` receiver notifies nobody yet, which is enough to start. Check the Prometheus configuration and the rules before you restart:

```bash
docker compose exec prometheus promtool check config /etc/prometheus/prometheus.yml
docker compose up --detach
docker compose restart prometheus
```

## Watch an alert fire

Open <http://localhost:9090/alerts>. The app fails one request in ten on purpose, so `HighErrorRate` is pending at once and firing five minutes later. Now stop the app with `docker compose stop app`. Within a minute `TargetDown` is pending, and a minute after that it fires. Alertmanager, on <http://localhost:9093>, only receives alerts that fire: it shows `TargetDown` now, and `HighErrorRate` once its five minutes are over. Start the app again with `docker compose start app`, and `TargetDown` resolves.

## Send a notification

To be told in Slack about critical alerts, add a child route and a receiver:

```yaml title="alertmanager/alertmanager.yml"
route:
  receiver: default
  group_by: [alertname]
  routes:
    - matchers: ['severity="critical"']
      receiver: on-call

receivers:
  - name: default
  - name: on-call
    slack_configs:
      - api_url_file: /etc/alertmanager/slack-url
        channel: "#on-call"
        text: "{{ .CommonAnnotations.summary }}"
        send_resolved: true
```

An alert goes to the first child route that matches it, and to the top receiver otherwise. The webhook URL that Slack gives you is a password: anyone who has it can post to your channel. Write it into `alertmanager/slack-url` rather than into the configuration, and add that file to `.gitignore`. Email, PagerDuty and most other receivers have similar `_file` settings for their passwords and keys. Run `docker compose restart alertmanager` to load the new configuration.

## Try it yourself

1. Raise the `HighErrorRate` threshold to `0.2`, check the configuration and restart Prometheus. What happens to the alert, and why?
2. On <http://localhost:9093>, use **New Silence** to silence `TargetDown` for an hour, then stop the app. What do you see in Prometheus, and what in Alertmanager?
3. Write a rule that fires when the 95th percentile latency from the last lesson stays above 0.4 seconds for five minutes. Check it with `docker compose exec prometheus promtool check rules /etc/prometheus/alerts.yml`.

Next: [draw it all in Grafana](05-dashboards-with-grafana.md).
