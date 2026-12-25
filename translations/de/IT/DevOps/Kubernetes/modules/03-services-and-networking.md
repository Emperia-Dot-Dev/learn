---
translationOf: 10b9fe7d5db5
title: Services und Netzwerk
description: Gib einer Gruppe von Pods einen festen Namen, finde sie per DNS und erreiche sie von deinem eigenen Rechner aus.
---

# Services und Netzwerk

Jeder Pod bekommt eine eigene IP-Adresse, die `kubectl get pods --output wide` anzeigt. Pods werden aber ständig ersetzt, und jeder Ersatz bekommt eine neue Adresse. Niemand will eine Liste von Adressen aktuell halten: Du brauchst eine Adresse, die bleibt.

## Ein Service

Ein **Service** gibt einer Gruppe von Pods einen festen Namen und eine feste IP-Adresse und verteilt die Verbindungen auf sie. Er findet seine Pods über einen Label-Selektor, genau wie das ReplicaSet:

```yaml title="service.yaml"
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 80
```

`port` ist der Port, auf dem der Service lauscht, und `targetPort` der Port der Container, an die er weiterleitet. Oft sind beide gleich, aber sie müssen es nicht sein. Wende die Datei an und lass dir die Services anzeigen:

```console
$ kubectl get services
NAME         TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)   AGE
kubernetes   ClusterIP   10.96.0.1      <none>        443/TCP   7m37s
web          ClusterIP   10.96.237.27   <none>        80/TCP    0s
```

`ClusterIP` ist der Standardtyp: eine Adresse, die nur innerhalb des Clusters funktioniert. Der Service `kubernetes` ist der API-Server selbst. Hinter dem Service führt Kubernetes eine Liste der passenden Pods, die bereit für Datenverkehr sind, und aktualisiert sie, sobald ein Pod hinzukommt oder verschwindet. `kubectl get endpointslices --selector kubernetes.io/service-name=web` zeigt diese Liste an.

## Einen Service über seinen Namen finden

Innerhalb des Clusters hat jeder Service einen DNS-Namen. Um das auszuprobieren, startest du einen temporären Pod mit einer Shell:

```bash
kubectl run client --rm --stdin --tty --image=busybox:1.37 --restart=Never -- sh
```

`kubectl run` erstellt einen einzelnen Pod, ähnlich wie `docker run` einen Container erstellt. `--rm` löscht ihn, wenn du die Shell verlässt, `--stdin --tty` verbindet ihn mit deinem Terminal, und `--restart=Never` verhindert, dass Kubernetes ihn neu startet. kubectl warnt zuerst, dass die Sitzung in den Logs des Containers aufgezeichnet wird. Das ist normal. Frag dann den Service ein paarmal an:

```console
/ # wget -qO- http://web | head -1
Hostname: web-68f68cdb5f-mszp9
/ # wget -qO- http://web | head -1
Hostname: web-68f68cdb5f-lmwpc
```

Der Name `web` führt zum Service, und jede neue Verbindung kann bei einem anderen Pod landen. Lass `| head -1` weg, um die ganze Antwort zu sehen. Gib `exit` ein, wenn du fertig bist, dann wird der Pod gelöscht. Der kurze Name funktioniert von Pods im selben Namespace aus. Der vollständige Name ist `web.default.svc.cluster.local`: der Service, sein Namespace und dann eine feste Endung. Das ist dieselbe Idee wie bei den Dienstnamen in Docker Compose, nur kommt noch eine Lastverteilung über die Kopien hinzu.

## Den Cluster von deinem Rechner aus erreichen

Eine Cluster-IP funktioniert außerhalb des Clusters nicht. Es gibt mehrere Wege, einen Service aus deinem eigenen Browser oder mit `curl` zu erreichen. Eine **Portweiterleitung** verbindet einen Port auf deinem Rechner mit dem Service, solange der Befehl läuft:

```console
$ kubectl port-forward service/web 8080:80
Forwarding from 127.0.0.1:8080 -> 80
Forwarding from [::1]:8080 -> 80
```

Öffne <http://localhost:8080> oder führe in einem zweiten Terminal `curl http://localhost:8080` aus. Wie bei `--publish` in Docker kommt dein Port zuerst. Mit Strg+C beendest du die Weiterleitung. Die Portweiterleitung wählt einen einzigen Pod aus und schickt alles an ihn, deshalb ändert sich der Hostname in der Antwort nicht. Sie ist ein Werkzeug zur Fehlersuche, nicht der Weg, auf dem Nutzende eine Anwendung erreichen.

Ein Service vom Typ **NodePort** öffnet denselben Port auf jedem Node, im Bereich von 30000 bis 32767, und leitet ihn an die Pods weiter:

```yaml title="service.yaml" {2,8}
spec:
  type: NodePort
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 80
      nodePort: 30080
```

Nach einem `apply` zeigt `kubectl get service web` den Port als `80:30080/TCP` an. In einem echten Cluster würdest du jetzt die Adresse eines beliebigen Nodes verwenden. Bei kind ist der Node ein Docker-Container, dessen Ports nicht auf deinem Rechner veröffentlicht sind. Frag also aus ihm heraus: `docker exec kind-control-plane curl -s http://localhost:30080`.

Damit du Node-Ports im Browser öffnen kannst, muss kind sie beim Erstellen des Clusters veröffentlichen, mit [zusätzlichen Port-Mappings](https://kind.sigs.k8s.io/docs/user/configuration/#extra-port-mappings). Bei einem Cloud-Anbieter bekommt ein Service vom Typ **LoadBalancer** einen echten Load Balancer mit öffentlicher Adresse vor die Nodes gestellt. kind hat keine Cloud, die es fragen könnte, deshalb bleibt seine `EXTERNAL-IP` auf `<pending>`.

## Ein kurzer Blick auf Ingress

Eine Website hat meist einen einzigen öffentlichen Eingang, der jede Anfrage nach Hostname oder Pfad an den richtigen Service schickt. In Kubernetes sind diese Regeln ein **Ingress**:

```yaml title="ingress.yaml"
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web
spec:
  rules:
    - host: web.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web
                port:
                  number: 80
```

Ein Ingress ist nur eine Liste von Regeln. Ein **Ingress-Controller**, ein Webserver, der im Cluster läuft, liest sie und übernimmt das Routing. kind installiert keinen, deshalb hat diese Datei dort keine Wirkung. Cloud-Cluster und manche lokalen Cluster wie k3s bringen einen Controller mit.

> [!NOTE]
> Die Ingress-API ist eingefroren. Sie funktioniert weiter, aber neue Funktionen kommen in ihren Nachfolger, die [Gateway API](https://gateway-api.sigs.k8s.io/). In echten Clustern begegnest du beiden.

## Probier es selbst

1. Setze in `deployment.yaml` `replicas: 1`, wende die Datei an und frag den Service vom Client-Pod aus ein paarmal an. Was ändert sich? Setze den Wert danach wieder auf 5.
2. Ändere in `service.yaml` `targetPort` auf `8080` und wende die Datei an. Was sagt `wget` jetzt, und warum? Mach die Änderung danach rückgängig.
3. Wende `ingress.yaml` an und führe `kubectl get ingress` aus. Warum ist die Spalte `ADDRESS` leer?

Als Nächstes: [die Anwendung konfigurieren, ohne sie neu zu bauen](04-configuration-and-secrets.md).
