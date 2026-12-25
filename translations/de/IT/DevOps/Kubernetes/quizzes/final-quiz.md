---
translationOf: a071cc7a80e8
title: Abschlussquiz
description: Rollouts, Services, Konfiguration, Secrets, Probes und Ressourcen. Schließe zuerst die Lektionen ab.
---

## Das alte ReplicaSet

Nach einem Rolling Update listet `kubectl get replicasets` immer noch das alte ReplicaSet auf, mit 0 Pods. Warum behält Kubernetes es?

- [ ] Es ist ein Überbleibsel, das du von Hand löschen solltest
- [x] Es enthält die vorherige Version, sodass ein Rollback es nur wieder hochskalieren muss
- [ ] Es beantwortet noch Anfragen von Clients, die die alte Version verwenden

Explanation: Ein ReplicaSet mit 0 Pods führt nichts aus und bedient niemanden. Es wird behalten, damit `kubectl rollout undo` das vorherige Template in Sekunden zurückholen kann.

## Die Ports eines Service

Die Container lauschen auf Port 3000. Andere Pods sollen den Service auf Port 80 erreichen. Welcher Abschnitt `ports` ist richtig?

- [ ] Service-Port 3000, Container-Port 80

  ```yaml
  ports:
    - port: 3000
      targetPort: 80
  ```

- [x] Service-Port 80, Container-Port 3000

  ```yaml
  ports:
    - port: 80
      targetPort: 3000
  ```

Explanation: `port` ist der Port, auf dem der Service lauscht, und `targetPort` der, auf dem die Container lauschen. Mit der ersten Fassung müssten Clients Port 3000 verwenden, und der Service würde an einen Port weiterleiten, an dem nichts antwortet.

## Über Namespaces hinweg

Ein Pod im Namespace `default` braucht den Service `api` im Namespace `shop`, auf Port 80. Welche Adressen funktionieren?

- [x] `http://api.shop`
- [x] `http://api.shop.svc.cluster.local`
- [ ] `http://api`
- [ ] `http://localhost`

Explanation: Der kurze Name `api` wird im eigenen Namespace des Pods gesucht, also in `default`, und dort gibt es keinen solchen Service. Mit dem Namespace oder dem vollständigen Namen wird er gefunden. `localhost` ist immer der Pod selbst.

## Eine geänderte ConfigMap

Ein Deployment liest `WHOAMI_NAME` aus einer ConfigMap. Du änderst den Wert in der ConfigMap und wendest sie an, aber die Anwendung zeigt noch den alten Wert. Was hilft?

- [ ] Die ConfigMap ein zweites Mal anwenden
- [x] `kubectl rollout restart deployment/web`
- [ ] Eine Minute warten, bis das kubelet die Variable aktualisiert

Explanation: Ein Prozess bekommt seine Umgebungsvariablen beim Start, also sehen nur neue Container den neuen Wert. Warten hilft bei einer ConfigMap, die als Dateien eingebunden ist und die das kubelet nach etwa einer Minute aktualisiert, aber nie bei Umgebungsvariablen.

## Secrets

Welche Aussagen über Secrets stimmen?

- [x] Wer das Secret lesen kann, kann seine Werte dekodieren
- [ ] Dank Base64 kann man ein Secret-Manifest gefahrlos in Git committen
- [x] Wird ein Secret als Dateien eingebunden, bleibt der Wert aus der Umgebung des Prozesses heraus
- [ ] `kubectl describe secret` gibt die Werte im Klartext aus

Explanation: Base64 ist eine Kodierung, und `base64 --decode` macht sie ohne jeden Schlüssel rückgängig. Deshalb muss der Zugriff auf Secrets eingeschränkt sein, und deshalb gehören Manifeste mit Secrets nicht in Git. `kubectl describe` zeigt nur die Größe jedes Werts an.

## Probes und Ressourcen

Welche Aussagen stimmen?

- [x] Eine fehlschlagende Readiness-Probe nimmt den Pod aus seinen Services, ohne ihn neu zu starten
- [ ] Eine fehlschlagende Liveness-Probe nimmt den Pod aus seinen Services, startet ihn aber nie neu
- [x] Ein Pod, dessen CPU-Request auf keinen Node passt, bleibt `Pending`
- [ ] Ein Container, der mehr Arbeitsspeicher verbraucht, als sein Limit erlaubt, wird ausgebremst, bis er weniger verbraucht

Explanation: Die Readiness entscheidet, ob ein Pod Datenverkehr bekommt, die Liveness, ob sein Container neu gestartet wird. Der Scheduler platziert Pods anhand ihrer Requests, deshalb bleibt ein Pod mit einem Request, den kein Node erfüllen kann, im Wartezustand. Wer das CPU-Limit überschreitet, wird ausgebremst, wer aber das Speicherlimit überschreitet, wird beendet, mit dem Grund `OOMKilled`.
