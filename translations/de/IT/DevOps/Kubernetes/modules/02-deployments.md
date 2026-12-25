---
translationOf: c499e0d0c20c
title: Deployments
description: Halte mehrere Kopien eines Pods am Laufen, skaliere sie, aktualisiere sie ohne Ausfallzeit und rolle zurück.
---

# Deployments

Einen Pod erstellst du nur selten selbst. Du erstellst ein **Deployment**: Es beschreibt, welche Pods du willst und wie viele davon, und ein Controller sorgt dafür, dass es sie gibt. Die Anwendung für den Rest dieses Kurses ist `traefik/whoami`, ein winziger Webserver, der auf jede Anfrage mit dem Namen des Pods antwortet, der sie bearbeitet hat. So siehst du immer, welche Kopie die Arbeit gemacht hat.

```yaml title="deployment.yaml" {6-9,12-13}
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: traefik/whoami:v1.11.0
          ports:
            - containerPort: 80
```

Alles unter `template` ist ein Pod-Manifest ohne `apiVersion` und `kind`: Das Deployment erzeugt daraus jeden seiner Pods, und `replicas` sagt, wie viele es davon behalten soll. Das Image hat eine genaue Version, damit alle Pods denselben Code ausführen und du entscheidest, wann er sich ändert. Wende die Datei an und lass dir die Pods anzeigen:

```console
$ kubectl get pods
NAME                 READY   STATUS    RESTARTS   AGE
web-95c5fff4-6k9wv   1/1     Running   0          36s
web-95c5fff4-6ttmk   1/1     Running   0          36s
web-95c5fff4-knl8b   1/1     Running   0          36s
```

## Die Ebene dazwischen

Ein Deployment erstellt Pods nicht direkt. Es erstellt ein **ReplicaSet**, dessen einzige Aufgabe es ist, die richtige Anzahl gleicher Pods am Laufen zu halten. Die Namen der Pods zeigen diese Kette: erst das Deployment, dann ein Anhang für das ReplicaSet, dann einer für den Pod. `kubectl get deployments` und `kubectl get replicasets` zeigen die beiden oberen Ebenen an.

## Selbstheilung

Lösche einen der Pods, mit einem Namen aus deiner eigenen Liste, und sieh noch einmal nach:

```console
$ kubectl delete pod web-95c5fff4-6k9wv
pod "web-95c5fff4-6k9wv" deleted from default namespace
$ kubectl get pods
NAME                 READY   STATUS    RESTARTS   AGE
web-95c5fff4-6d4b6   1/1     Running   0          1s
web-95c5fff4-6ttmk   1/1     Running   0          38s
web-95c5fff4-knl8b   1/1     Running   0          38s
```

Das ReplicaSet hat zwei Pods gezählt, wo drei gewünscht waren, und einen erstellt. Fällt ein Node aus, passiert dasselbe mit allen seinen Pods: Sie werden auf den verbleibenden Nodes neu erstellt.

## Labels und Selektoren

Woher weiß das ReplicaSet, welche Pods ihm gehören? Nicht über den Namen, sondern über **Labels**: Schlüssel-Wert-Paare, die du an jedes Objekt hängen kannst. Das Template gibt jedem Pod das Label `app: web`, und der `selector` sagt: „Die Pods mit dem Label `app: web` gehören mir.“ `kubectl get pods --show-labels` zeigt sie an, und `kubectl get pods --selector app=web` listet nur die Pods mit diesem Label auf. In der nächsten Lektion findet ein Service mit demselben Selektor die Pods, an die er den Datenverkehr schickt.

> [!WARNING]
> Den `selector` eines Deployments kannst du nicht mehr ändern, sobald es existiert, und er muss zu den Labels im Template passen. Wähle Labels, die sagen, was die Pods sind, wie `app: web`, und nichts, was sich ändert, wie eine Versionsnummer.

## Skalieren

Ändere in der Datei `replicas: 3` in `replicas: 5` und wende sie erneut an. Zwei neue Pods starten, die drei anderen bleiben unberührt. `kubectl scale deployment web --replicas=2` ändert die Anzahl ohne die Datei. Dann beschreibt die Datei aber nicht mehr, was läuft, und das nächste `apply` setzt die Anzahl stillschweigend zurück. Lass die Datei die einzige Quelle der Wahrheit sein und ändere sie zuerst.

## Rolling Updates

Ändere das Image in `deployment.yaml` auf die nächste Version, `traefik/whoami:v1.12.0`. Wende die Datei an und verfolge dann das Update:

```bash
kubectl apply --filename deployment.yaml
kubectl rollout status deployment/web
```

Kubernetes stoppt nicht alle Pods und startet dann neue. Es erstellt aus dem neuen Template ein zweites ReplicaSet und verschiebt die Pods ein paar auf einmal: einen neuen starten, warten, bis er läuft, einen alten stoppen. Die Anwendung antwortet die ganze Zeit über. Standardmäßig darf während des Updates höchstens ein Viertel der Pods fehlen und höchstens ein Viertel zusätzlich laufen. Danach bleibt das alte ReplicaSet bestehen, ohne Pods. Es merkt sich die vorherige Version, und deshalb geht der Weg zurück so schnell:

```console
$ kubectl get replicasets
NAME             DESIRED   CURRENT   READY   AGE
web-68f68cdb5f   5         5         5       16s
web-95c5fff4     0         0         0       90s
```

## Wenn ein Update schiefgeht

Setze das Image auf eine Version, die es nicht gibt, `traefik/whoami:v9.9.9`, und wende die Datei an:

```console
$ kubectl get pods
NAME                   READY   STATUS             RESTARTS   AGE
web-68f68cdb5f-bg96k   1/1     Running            0          48s
...
web-69df4547cd-fp5vc   0/1     ErrImagePull       0          41s
web-69df4547cd-gz2s6   0/1     ImagePullBackOff   0          41s
```

Die neuen Pods können nicht starten, also bleibt das Update an dieser Stelle stehen, und vier alte Pods bedienen weiter die Anfragen. `kubectl describe pod` auf einem der neuen Pods sagt dir, warum: Das Image wurde nicht gefunden (`not found`). Der sauberste Weg zurück ist, wieder `v1.12.0` in die Datei zu schreiben und sie anzuwenden. Wenn es schnell gehen muss, listet `kubectl rollout history deployment/web` die Revisionen auf, und ein einziger Befehl kehrt zur vorherigen zurück:

```bash
kubectl rollout undo deployment/web
```

kubectl gibt dabei eine Warnung aus: Der Rollback ändert den Cluster, nicht deine Datei. Korrigiere auch die Datei, sonst bringt das nächste `apply` die kaputte Version zurück.

## Probier es selbst

1. Führe in einem zweiten Terminal `kubectl get pods --watch` aus (Strg+C beendet es). Ändere das Image zurück auf `v1.11.0`, wende die Datei an und sieh zu, wie die Pods ersetzt werden.
2. Lösche zwei Pods mit einem Befehl, `kubectl delete pod <first> <second>`. Wie lange braucht das Deployment, bis es sich erholt hat?
3. Ändere das Label im Template in `app: website`, lass aber den Selektor, wie er ist, und wende die Datei an. Was sagt die Fehlermeldung, und was würde schiefgehen, wenn Kubernetes die Änderung annähme?

Wenn du fertig bist, prüfe mit dem [Quiz](../quizzes/quiz.md), was du behalten hast.

Als Nächstes: [den Pods eine feste Adresse geben](03-services-and-networking.md).
