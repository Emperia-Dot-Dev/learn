---
translationOf: 307c2d8c64c3
title: Warum Kubernetes
description: Was ein Cluster für dich erledigt, wie du einen auf deinem eigenen Rechner betreibst und wie du deinen ersten Pod startest.
---

# Warum Kubernetes

Mit Docker gibst du einem einzelnen Rechner Anweisungen: Starte diesen Container, stoppe jenen. Stürzt der Prozess darin ab, bleibt der Container gestoppt, es sei denn, du hast eine Neustart-Richtlinie festgelegt. Fällt der Rechner aus, ist alles darauf weg, bis es jemand bemerkt.

Kubernetes dreht das um. Du sagst ihm nicht, was es *tun* soll, sondern was *existieren* soll: nicht „starte drei Container aus diesem Image“, sondern „drei Container aus diesem Image sollen laufen“. Dieser Satz beschreibt einen **gewünschten Zustand**. Kubernetes speichert ihn, vergleicht ihn mit dem, was wirklich läuft, und schließt jede Lücke, die es findet, immer wieder. Stürzt ein Container ab oder verschwindet ein Rechner, startet woanders ein Ersatz. Genau das ist mit **Selbstheilung** gemeint: Nichts wird repariert, kaputte Teile werden ersetzt.

## Die Teile eines Clusters

| Teil | Läuft auf | Was er macht |
| --- | --- | --- |
| API-Server | Control Plane | Der Eingang. `kubectl` und alle anderen Teile sprechen mit ihm |
| etcd | Control Plane | Eine Datenbank, die den gewünschten Zustand speichert |
| Scheduler | Control Plane | Wählt für jeden neuen Pod einen Node aus |
| Controller Manager | Control Plane | Führt die Schleifen aus, die vergleichen und ausgleichen |
| kubelet | Jedem Node | Startet die Container auf seinem Node und behält sie im Auge |
| Container-Runtime | Jedem Node | Führt die Container aus, so wie Docker auf deinem Rechner |

Auf einem Laptop passt das alles auf einen Rechner. Im Produktivbetrieb hat die Control Plane meist drei Rechner für sich allein, damit der Cluster weiterläuft, wenn einer davon ausfällt.

## Ein Cluster auf deinem Rechner

Dieser Kurs verwendet **kind**, kurz für *Kubernetes in Docker*. Es betreibt einen ganzen Cluster in einem Docker-Container und ist genauso schnell weggeworfen wie erstellt. Installiere zwei Programme: [kubectl](https://kubernetes.io/docs/tasks/tools/), den Kommandozeilen-Client für jeden Kubernetes-Cluster, und [kind](https://kind.sigs.k8s.io/docs/user/quick-start/#installation) selbst. Führe dann, während Docker läuft, Folgendes aus:

```bash
kind create cluster
```

kind startet einen Container namens `kind-control-plane` und richtet `kubectl` so ein, dass es mit ihm spricht. Beim ersten Mal dauert das ein paar Minuten, weil das Node-Image heruntergeladen wird. Prüfe, ob der Cluster antwortet:

```console
$ kubectl get nodes
NAME                 STATUS   ROLES           AGE   VERSION
kind-control-plane   Ready    control-plane   95s   v1.37.0
```

Zum Lernen reicht ein einziger Node: Er führt die Control Plane aus und außerdem deine Anwendungen.

> [!NOTE]
> Auch minikube, k3d und die Kubernetes-Option in den Einstellungen von Docker Desktop geben dir einen lokalen Cluster. Sie unterscheiden sich darin, wie du den Cluster erstellst, nicht darin, wie du ihn benutzt: Die `kubectl`-Befehle in diesem Kurs funktionieren auf allen gleich.

## Dein erster Pod

Kubernetes führt keine nackten Container aus. Das Kleinste, was es ausführt, ist ein **Pod**: ein Container oder einige wenige, die eng zusammengehören und sich eine Netzwerkadresse teilen. Du beschreibst ihn in einer YAML-Datei, einem sogenannten **Manifest**:

```yaml title="pod.yaml"
apiVersion: v1
kind: Pod
metadata:
  name: hello
spec:
  containers:
    - name: nginx
      image: nginx:alpine
      ports:
        - containerPort: 80
```

`apiVersion` und `kind` sagen, um welche Art von Objekt es sich handelt, `metadata` gibt ihm einen Namen, und `spec` beschreibt den gewünschten Zustand. Jedes Manifest hat diese vier Teile. Schick es an den Cluster:

```console
$ kubectl apply --filename pod.yaml
pod/hello created
$ kubectl get pods
NAME    READY   STATUS    RESTARTS   AGE
hello   1/1     Running   0          72s
```

`apply` bedeutet „bring den Cluster auf den Stand dieser Datei“: Es erstellt, was fehlt, und ändert, was abweicht. Du kannst es also nach jeder Änderung erneut ausführen. Die Kurzform von `--filename` ist `-f`. Steht im Status noch `ContainerCreating`, wird das Image gerade heruntergeladen. Frag in einem Moment noch einmal nach.

## Mit dem Cluster sprechen

Jeder `kubectl`-Befehl ist gleich aufgebaut: ein Verb, eine Objektart und oft ein Name.

```bash
kubectl get pods --output wide     # list, with each Pod's node and IP address
kubectl describe pod hello         # every detail, and the recent events
kubectl logs hello                 # what the container printed
kubectl exec hello -- nginx -v     # run a command inside the container
```

Alles nach `--` ist der Befehl, der im Container ausgeführt wird, keine Option für `kubectl`. Wenn ein Pod nicht startet, sieh dir zuerst `describe` an. Die Ereignisse am Ende erzählen seine Geschichte:

```text
Events:
  Type    Reason     Age   From               Message
  ----    ------     ----  ----               -------
  Normal  Scheduled  73s   default-scheduler  Successfully assigned default/hello to kind-control-plane
  Normal  Pulling    73s   kubelet            spec.containers{nginx}: Pulling image "nginx:alpine"
  ...
  Normal  Started    37s   kubelet            spec.containers{nginx}: Container started
```

Hier siehst du die Teile des Clusters bei der Arbeit: Der Scheduler hat einen Node ausgewählt, dann hat das kubelet auf diesem Node das Image heruntergeladen und den Container gestartet.

## Ein Pod allein heilt nicht

```console
$ kubectl delete pod hello
pod "hello" deleted from default namespace
$ kubectl get pods
No resources found in default namespace.
```

Nichts holt ihn zurück. Das kubelet startet einen Container neu, der innerhalb eines Pods abstürzt. Wird aber der Pod selbst gelöscht oder fällt sein Node aus, erstellt niemand einen neuen. Dafür braucht ein Pod einen Besitzer, der über ihn wacht.

## Probier es selbst

1. Wende `pod.yaml` erneut an und führe `kubectl get pods --output wide` aus. Auf welchem Node liegt der Pod, und welche IP-Adresse hat er bekommen?
2. Kopiere `pod.yaml` nach `pod2.yaml`, ändere in der Kopie `name: hello` in `name: hello2` und wende sie an. Wie viele Pods gibt es jetzt, und warum wurde der erste nicht angerührt?
3. Öffne mit `kubectl exec --stdin --tty hello -- sh` eine Shell im Container und führe `hostname` aus. Woher kommt dieser Name? Mit `exit` verlässt du die Shell wieder.

Wenn du fertig bist, lösche beide Pods mit `kubectl delete pod hello hello2`.

Als Nächstes: [Pods mit Deployments am Laufen halten](02-deployments.md).
