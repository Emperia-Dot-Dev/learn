---
translationOf: 794d9988a325
title: Les alertes
description: Écrivez des règles d’alerte, comprenez pourquoi `for` compte, et laissez Alertmanager décider qui est prévenu d’une alerte.
---

# Les alertes

Un tableau de bord n’aide que tant que quelqu’un le regarde. Une alerte, elle, vient à vous. Prometheus partage le travail en deux : il évalue des **règles d’alerte**, des requêtes PromQL qui ne renvoient rien tant que tout va bien, et envoie ce qu’elles trouvent à **Alertmanager**. Alertmanager regroupe les alertes, retient celles que vous avez mises en sourdine, et envoie les notifications.

## Les règles d’alerte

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

- `expr` est une requête PromQL, et chaque série qu’elle renvoie devient une alerte. Les comparaisons filtrent : `up == 0` ne renvoie que les cibles en panne, donc un jour normal, la requête ne renvoie rien.
- Les `labels` sont ajoutés à l’alerte. `severity` n’est qu’une convention, mais Alertmanager peut s’en servir pour décider où envoyer une alerte.
- `annotations` contient du texte destiné aux personnes qui reçoivent l’alerte. `{{ $labels.job }}` et `{{ $value }}` sont remplis pour chaque alerte, et `humanizePercentage` transforme 0,1 en 10 %.

`for` décide du moment où une alerte commence. Tant que son expression ne renvoie rien, l’alerte est **inactive**. Quand l’expression commence à renvoyer une série, l’alerte passe à l’état **pending** (en attente), et ce n’est que si elle est toujours vraie à chaque évaluation pendant toute la durée de `for` qu’elle passe à l’état **firing** (déclenchée). Sans `for`, une seule collecte ratée pendant un redémarrage réveillerait la personne d’astreinte à trois heures du matin. Choisissez la durée la plus courte qui ignore les petits incidents sans importance : plus elle est longue, plus vous apprenez tard l’existence des vrais problèmes.

## Charger les règles

Remplacez la section `global` en haut de `prometheus/prometheus.yml` par ces lignes, et gardez `scrape_configs` en dessous :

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

`evaluation_interval` indique à quelle fréquence les règles sont vérifiées ; sans lui, c’est une fois par minute. Le chemin dans `rule_files` est relatif au fichier de configuration. Ajoutez ensuite Alertmanager à `compose.yaml`, et donnez-lui sa propre configuration :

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

Chaque alerte entre par la `route` et va vers un **receiver** (destinataire). `group_by` réunit les alertes de même nom dans une seule notification, pour que vingt serveurs qui tombent en même temps envoient un seul message, et non vingt. Par défaut, Alertmanager attend 30 secondes d’autres alertes d’un nouveau groupe avant d’envoyer quoi que ce soit, et répète une alerte non résolue toutes les quatre heures. Le receiver `default` ne prévient encore personne, ce qui suffit pour commencer. Vérifiez la configuration de Prometheus et les règles avant de redémarrer :

```bash
docker compose exec prometheus promtool check config /etc/prometheus/prometheus.yml
docker compose up --detach
docker compose restart prometheus
```

## Regarder une alerte se déclencher

Ouvrez <http://localhost:9090/alerts>. L’application fait échouer exprès une requête sur dix, donc `HighErrorRate` passe tout de suite à l’état pending, et à l’état firing cinq minutes plus tard. Arrêtez maintenant l’application avec `docker compose stop app`. En moins d’une minute, `TargetDown` passe à l’état pending, et une minute plus tard elle se déclenche. Alertmanager, sur <http://localhost:9093>, ne reçoit que les alertes déclenchées : il affiche `TargetDown` maintenant, et `HighErrorRate` une fois ses cinq minutes écoulées. Redémarrez l’application avec `docker compose start app`, et `TargetDown` est résolue.

## Envoyer une notification

Pour recevoir les alertes critiques dans Slack, ajoutez une route enfant et un receiver :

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

Une alerte va vers la première route enfant qui lui correspond, et sinon vers le receiver de premier niveau. L’URL de webhook que Slack vous donne est un mot de passe : quiconque la possède peut publier dans votre canal. Écrivez-la dans `alertmanager/slack-url` plutôt que dans la configuration, et ajoutez ce fichier à `.gitignore`. L’e-mail, PagerDuty et la plupart des autres receivers ont des réglages `_file` semblables pour leurs mots de passe et leurs clés. Lancez `docker compose restart alertmanager` pour charger la nouvelle configuration.

## À vous de jouer

1. Relevez le seuil de `HighErrorRate` à `0.2`, vérifiez la configuration et redémarrez Prometheus. Que devient l’alerte, et pourquoi ?
2. Sur <http://localhost:9093>, utilisez **New Silence** pour mettre `TargetDown` en sourdine pendant une heure, puis arrêtez l’application. Que voyez-vous dans Prometheus, et que voyez-vous dans Alertmanager ?
3. Écrivez une règle qui se déclenche quand le 95e percentile de la latence vu dans la leçon précédente reste au-dessus de 0,4 seconde pendant cinq minutes. Vérifiez-la avec `docker compose exec prometheus promtool check rules /etc/prometheus/alerts.yml`.

Ensuite : [tout représenter dans Grafana](05-dashboards-with-grafana.md).
