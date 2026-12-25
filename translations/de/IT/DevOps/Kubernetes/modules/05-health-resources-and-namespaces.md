---
translationOf: f0f163ea058c
title: Health Checks, Ressourcen und Namespaces
description: Lass den Cluster einen kaputten Container bemerken, gib jedem Container seinen Anteil am Rechner und halte Anwendungen voneinander getrennt.
---

# Health Checks, Ressourcen und Namespaces

Bisher wusste Kubernetes über jeden Container nur eines: ob sein Prozess läuft. Ein Prozess kann laufen und trotzdem nutzlos sein, weil er in einer Schleife hängt oder noch seine Daten lädt. In dieser Lektion verrätst du dem Cluster mehr: wie er den Zustand eines Containers prüfen kann und wie viel vom Rechner der Container braucht.

## Probes

Eine **Probe** ist eine Prüfung, die das kubelet immer wieder an einem Container durchführt. Zwei Arten sind besonders wichtig:

| Probe | Sie fragt | Wenn sie fehlschlägt |
| --- | --- | --- |
| Readiness | Kann dieser Container gerade Datenverkehr annehmen? | Der Pod wird aus seinen Services genommen, bis die Prüfung wieder klappt |
| Liveness | Funktioniert dieser Container überhaupt noch? | Der Container wird neu gestartet |

`whoami` antwortet auf `/health` mit dem Status 200, solange es gesund ist. Füge dem Container in `deployment.yaml` unterhalb von `env` beide Probes hinzu:

```yaml title="deployment.yaml"
          readinessProbe:
            httpGet:
              path: /health
              port: 80
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /health
              port: 80
            periodSeconds: 10
```

Setze außerdem `replicas: 3`, damit die Ausgabe kurz bleibt, und wende die Datei an. Standardmäßig gilt eine Probe nach drei fehlgeschlagenen Prüfungen in Folge als fehlgeschlagen. Diese Readiness-Probe reagiert also innerhalb von etwa 15 Sekunden und die Liveness-Probe innerhalb von etwa 30.

Um sie bei der Arbeit zu sehen, machst du absichtlich einen Pod kaputt: Eine POST-Anfrage an `/health` legt fest, mit welchem Statuscode `whoami` antwortet. Leite einen Port an einen der Pods weiter, mit einem Namen aus `kubectl get pods`, zum Beispiel `kubectl port-forward pod/web-6d476c6cc8-sgrl9 8080:80`. Mach diesen Pod in einem zweiten Terminal kaputt und beobachte dann, was passiert:

```bash
curl --request POST --data 500 http://localhost:8080/health
kubectl get pods --watch
```

```console
NAME                   READY   STATUS    RESTARTS       AGE
web-6d476c6cc8-sgrl9   1/1     Running   0              4m48s
...
web-6d476c6cc8-sgrl9   0/1     Running   0              5m1s
web-6d476c6cc8-sgrl9   0/1     Running   1 (0s ago)     5m11s
web-6d476c6cc8-sgrl9   1/1     Running   1 (0s ago)     5m11s
```

Zuerst schlägt die Readiness-Probe fehl: `READY` fällt auf `0/1`, und der Service schickt keine Anfragen mehr an diesen Pod. Dann schlägt die Liveness-Probe fehl, und das kubelet startet den Container neu. Der neue Container antwortet wieder mit 200, also wird der Pod bereit. Die Ereignisse in `kubectl describe pod` erzählen dieselbe Geschichte: `Readiness probe failed`, `Liveness probe failed` und dann `Container web failed liveness probe, will be restarted`.

> [!WARNING]
> Eine Liveness-Probe sollte nur den Container selbst prüfen. Prüft sie auch eine Datenbank, lässt ein Ausfall der Datenbank Kubernetes jede Kopie deiner Anwendung neu starten, und das behebt gar nichts. Für Anwendungen, die lange zum Starten brauchen, fügst du eine `startupProbe` hinzu, damit die Liveness-Probe sie in Ruhe lässt, bis sie hochgefahren sind.

## Requests und Limits

Ein Container kann angeben, wie viel er braucht und wie viel er höchstens verwenden darf. Füge Folgendes unterhalb der Probes hinzu:

```yaml title="deployment.yaml"
          resources:
            requests:
              cpu: 50m
              memory: 32Mi
            limits:
              memory: 64Mi
```

- Ein **Request** wird für den Container reserviert. Der Scheduler platziert einen Pod nur auf einem Node, der noch genug Kapazität frei hat, und ein Pod, dessen Requests auf keinen Node passen, bleibt `Pending`. `50m` steht für 50 Millicores, ein Zwanzigstel eines CPU-Kerns, und `Mi` bedeutet Mebibyte.
- Ein **Limit** ist eine Obergrenze. Ein Container, der mehr CPU will, als sein Limit erlaubt, wird ausgebremst. Ein Container, der mehr Arbeitsspeicher verbraucht, als sein Limit erlaubt, wird beendet, und sein Status zeigt `OOMKilled`.

Hier gibt es kein CPU-Limit, der Container darf also freie CPU nutzen, wenn der Node welche hat. Ohne Requests kann der Scheduler aber nicht wissen, wie viel Platz ein Pod braucht, und ein gieriger Container kann seine Nachbarn aushungern. Setze Requests für alles, was du deployst.

## Namespaces

Ein **Namespace** ist eine benannte Gruppe von Objekten in einem Cluster. Teams und Umgebungen bekommen jeweils einen eigenen, damit sich Namen nicht in die Quere kommen und sich Rechte und Kontingente für jeden einzeln festlegen lassen. Alles bisher ist in `default` gelandet, und `kube-system` enthält die Teile des Clusters selbst. Bei kind läuft dort die Control Plane aus der ersten Lektion, in Form von Pods:

```console
$ kubectl get pods --namespace kube-system
NAME                                         READY   STATUS    RESTARTS   AGE
coredns-559f6c778d-dpznh                     1/1     Running   0          22m
etcd-kind-control-plane                      1/1     Running   0          22m
kube-apiserver-kind-control-plane            1/1     Running   0          22m
...
```

Erstelle einen Namespace mit einer zweiten Anwendung darin. `kubectl create deployment` und `kubectl expose` erzeugen ein Deployment und einen Service, ohne dass du eine Datei schreiben musst:

```bash
kubectl create namespace staging
kubectl create deployment hello --image=traefik/whoami:v1.12.0 --namespace staging
kubectl expose deployment hello --port 80 --namespace staging
```

`kubectl get pods` zeigt den neuen Pod erst an, wenn du `--namespace staging` hinzufügst. In einer Client-Shell, die in `default` läuft, schlägt der kurze Name fehl, und der Name mit dem Namespace funktioniert:

```console
/ # wget -qO- http://hello | head -1
wget: bad address 'hello'
/ # wget -qO- http://hello.staging | head -1
Hostname: hello-5b8c6ff5-b96v6
```

`kubectl config set-context --current --namespace=staging` macht `staging` zum Standard für deine Befehle, bis du wieder `default` einstellst. `kubectl delete namespace staging` löscht den Namespace und alles darin: ein schneller Weg zum Aufräumen und ein gefährlicher Befehl auf einem gemeinsam genutzten Cluster.

> [!NOTE]
> Namespaces trennen Namen, keine Netzwerke. Standardmäßig kann sich jeder Pod immer noch mit jedem anderen verbinden. Network Policies und RBAC-Rechte bauen auf Namespaces auf, um das einzuschränken.

## Probier es selbst

1. Setze den CPU-Request auf `"100"`, also hundert Kerne, und wende die Datei an. Welchen Status hat der neue Pod, was sagen seine Ereignisse, und warum laufen die alten Pods weiter? Setze den Wert danach zurück.
2. Ändere den Port der Liveness-Probe auf `8080`, wo nichts lauscht, und wende die Datei an. Beobachte zwei Minuten lang die Spalte `RESTARTS`. Warum gelten die Pods trotzdem als bereit?
3. Erstelle einen eigenen Namespace und wende `deployment.yaml` darin mit `--namespace` an. Warum starten diese Pods nicht?

Wenn du fertig bist, lösche den Cluster mit `kind delete cluster` und prüfe mit dem [Abschlussquiz](../quizzes/final-quiz.md), was du gelernt hast.

Als Nächstes: [Zum Weiterlesen](../resources.md).
