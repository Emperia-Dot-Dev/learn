---
translationOf: 582e144dff81
title: Eine Anwendung instrumentieren
description: Füge einer kleinen Node.js-App einen Counter und ein Histogramm hinzu, veröffentliche sie und behalte die Zahl der Zeitreihen im Griff.
---

# Eine Anwendung instrumentieren

Ein Exporter kann dir sagen, dass die CPU beschäftigt ist. Nur dein eigener Code weiß, wie viele Bestellungen er angenommen hat oder wie lange die Checkout-Seite für eine Antwort gebraucht hat. Wenn du deinem Code Messungen hinzufügst, **instrumentierst** du ihn. Jede verbreitete Sprache hat eine Client-Bibliothek für Prometheus, die die Zahlen im Arbeitsspeicher hält und die Seite `/metrics` für dich ausliefert.

## Eine kleine App zum Beobachten

Die App liegt in einem Ordner `app` neben `compose.yaml` und braucht eine einzige Bibliothek, `prom-client`. Führe diese Befehle im Ordner `monitoring` aus: Sie erstellen `app` und lassen einen Node.js-Container eine `package.json` und eine `package-lock.json` hineinschreiben. `--user` sorgt dafür, dass die Dateien dir gehören und nicht root.

```bash
mkdir app
docker run --rm --user "$(id -u):$(id -g)" --volume "$PWD/app:/app" --workdir /app node:24-alpine npm install --package-lock-only --save-exact prom-client@15.1.3
```

Füge dann den Code und ein Dockerfile hinzu:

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

Jede Anfrage dauert bis zu einer halben Sekunde, und eine von zehn schlägt fehl. So hast du etwas zu beobachten. Die App veröffentlicht drei Arten von Metriken:

- `http_requests_total` ist ein **Counter**: eine Zahl, die nur steigt und wieder bei 0 beginnt, wenn das Programm neu startet. Namen von Countern enden auf `_total`, und das Label `code` führt eine eigene Zählung pro Statuscode. Eine Zählung seit dem Start wirkt vielleicht weniger nützlich als „Anfragen pro Sekunde“, aber sie verliert nichts, wenn ein Scrape fehlschlägt. Die Rate berechnet Prometheus, wenn du abfragst.
- `http_request_duration_seconds` ist ein **Histogramm**. Es sortiert jede Dauer in **Buckets** ein, hier von 50 Millisekunden bis zu einer Sekunde, damit du später fragen kannst, wie langsam die langsamsten Anfragen waren. Sein Name endet auf seine Einheit, und zwar Sekunden statt Millisekunden, wie es sich für Namen in Prometheus gehört.
- `collectDefaultMetrics()` fügt Metriken über den Prozess selbst hinzu. Mehrere davon, etwa der belegte Arbeitsspeicher, sind **Gauges**: Werte, die steigen und fallen.

## Die App in den Stack aufnehmen

Füge den Dienst zu `compose.yaml` hinzu und einen dritten Job zu `prometheus/prometheus.yml`:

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

`labels` fügt jeder Zeitreihe dieses Targets `env="dev"` hinzu, das hilft, Umgebungen auseinanderzuhalten. Bau und starte die App mit `docker compose up --detach --build` und führe `docker compose restart prometheus` aus. Öffne dann ein zweites Terminal und schick in einer Schleife Anfragen. Lass sie während der nächsten Lektionen laufen und beende sie mit Strg+C, wenn du fertig bist:

```bash
while true; do curl --silent --output /dev/null http://localhost:8080/; done
```

Sieh dir nach einer Minute den Counter auf der Metrikseite der App an. Das Histogramm ist auch da, als mehrere Zeitreihen, deren Namen auf `_bucket`, `_sum` und `_count` enden. Wie man sie liest, zeigt die nächste Lektion.

```bash
curl --silent http://localhost:8080/metrics | grep ^http_requests_total
```

```text
http_requests_total{code="200"} 234
http_requests_total{code="500"} 32
```

## Labels und Kardinalität

Jede Kombination von Label-Werten ist eine eigene Zeitreihe, mit eigenem Arbeitsspeicher und Speicherplatz in Prometheus. Ein Label für den Statuscode ist in Ordnung, denn es gibt nur wenige Codes. Ein Label mit der angefragten URL ist es nicht: Jeder Bot, der eine zufällige Adresse ausprobiert, würde eine neue Zeitreihe erzeugen, und Prometheus würde langsam volllaufen.

> [!CAUTION]
> Schreib nie Benutzer-IDs, E-Mail-Adressen, vollständige URLs oder andere unbegrenzte Werte in Labels. Diese **Kardinalitätsexplosion** ist der häufigste Weg, Prometheus zu überlasten. Bewahre solche Details in Logs auf.

## Probier es selbst

1. Frag in Prometheus `process_resident_memory_bytes` ab. Wie viele Zeitreihen gibt es, und welches Label unterscheidet sie?
2. Füge ein Gauge namens `http_requests_in_progress` hinzu. Ruf sein `inc()` auf, wenn eine Anfrage beginnt, und `dec()`, wenn sie endet, bau die App neu und finde das Gauge auf der Abfrageseite.
3. Du willst Anfragen pro Seite zählen. Warum ist `request.url` ein schlechter Wert für ein Label `route`, und was könntest du stattdessen verwenden?

Wenn du fertig bist, prüfe mit dem [Quiz](../quizzes/quiz.md), was du behalten hast.

Als Nächstes: [deine Metriken mit PromQL abfragen](03-querying-with-promql.md).
