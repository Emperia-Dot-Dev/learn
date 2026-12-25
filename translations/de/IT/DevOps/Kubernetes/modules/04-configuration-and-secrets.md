---
translationOf: 3907929a3eaf
title: Konfiguration und Secrets
description: Übergib Einstellungen und Passwörter als Umgebungsvariablen oder Dateien an Container, ohne das Image neu zu bauen.
---

# Konfiguration und Secrets

Dasselbe Image soll in der Entwicklung, im Test und im Produktivbetrieb laufen. Was sich dazwischen ändert, ist die Konfiguration: ein Name, eine Adresse, ein Passwort. Bei Docker hast du diese Werte mit `--env` übergeben. In Kubernetes speicherst du sie als **ConfigMaps** und **Secrets** im Cluster, und die Pods verweisen auf sie.

## Eine ConfigMap

Eine ConfigMap ist eine Sammlung von Schlüsseln und Werten. Ein Wert kann ein kurzes Wort sein oder eine ganze Datei:

```yaml title="configmap.yaml"
apiVersion: v1
kind: ConfigMap
metadata:
  name: web-config
data:
  name: blue
  settings.json: |
    {"theme": "dark", "pageSize": 20}
```

Das `|` leitet einen Textblock ein, der seine Zeilenumbrüche behält. So schreibst du eine Datei in YAML. Wende die Datei an und lies sie dann mit `kubectl describe configmap web-config` wieder aus.

## Als Umgebungsvariablen

`whoami` liest eine Variable namens `WHOAMI_NAME` und nimmt sie in seine Antwort auf. Füge dem Container in `deployment.yaml` unterhalb von `ports` einen Abschnitt `env` hinzu:

```yaml title="deployment.yaml"
          env:
            - name: WHOAMI_NAME
              valueFrom:
                configMapKeyRef:
                  name: web-config
                  key: name
```

Wende die Datei an. Das Template hat sich geändert, also rollt das Deployment neue Pods aus. Frag dann aus einer Client-Shell nach, wie in der letzten Lektion:

```console
/ # wget -qO- http://web | head -2
Name: blue
Hostname: web-ff87bcc6b-r5lgl
```

Ändere jetzt in `configmap.yaml` `blue` in `green`, wende die Datei an und frag noch einmal. Die Antwort sagt immer noch `blue`. Ein Prozess bekommt seine Umgebungsvariablen beim Start, und diese Container sind vor der Änderung gestartet. `kubectl rollout restart deployment/web` ersetzt die Pods, ein paar auf einmal wie bei jedem Rolling Update, und danach sagt die Antwort `green`. Eine Änderung an einer ConfigMap erreicht Umgebungsvariablen nie von selbst.

## Als Dateien

Anwendungen, die eine Konfigurationsdatei lesen, können auch diese aus einer ConfigMap bekommen. Binde die ConfigMap als Volume ein, dann wird jeder Schlüssel zu einer Datei. Dieser kleine Pod gibt aus, was er findet:

```yaml title="config-check.yaml"
apiVersion: v1
kind: Pod
metadata:
  name: config-check
spec:
  restartPolicy: Never
  containers:
    - name: check
      image: busybox:1.37
      command: ["sh", "-c", "ls /etc/web && cat /etc/web/settings.json"]
      volumeMounts:
        - name: config
          mountPath: /etc/web
          readOnly: true
  volumes:
    - name: config
      configMap:
        name: web-config
```

Wende ihn an, warte ein paar Sekunden und lies, was er ausgegeben hat:

```console
$ kubectl logs config-check
name
settings.json
{"theme": "dark", "pageSize": 20}
```

`volumes` sagt, woher die Daten kommen, und `volumeMounts`, wo sie im Container erscheinen. Anders als Umgebungsvariablen werden eingebundene Dateien aktualisiert, wenn sich die ConfigMap ändert, mit einer Verzögerung von etwa einer Minute. Die Anwendung muss die Datei trotzdem neu einlesen, um die Änderung zu bemerken.

## Secrets

Ein **Secret** funktioniert wie eine ConfigMap, ist aber für Passwörter, Tokens und Schlüssel gedacht. Erstelle eines auf der Kommandozeile und sieh dir an, was gespeichert ist:

```console
$ kubectl create secret generic web-secret --from-literal=token=example-token
secret/web-secret created
$ kubectl get secret web-secret --output yaml
apiVersion: v1
data:
  token: ZXhhbXBsZS10b2tlbg==
...
$ kubectl get secret web-secret --output jsonpath='{.data.token}' | base64 --decode
example-token
```

> [!CAUTION]
> Base64 ist eine Kodierung, keine Verschlüsselung: Wer das Secret lesen kann, kann auch den Wert lesen. Standardmäßig sind Secrets nicht einmal in der Datenbank des Clusters verschlüsselt. Committe nie ein Secret-Manifest in Git, und gib so wenigen Personen und Programmen wie möglich das Recht, Secrets zu lesen. Wer in einem Namespace Pods erstellen darf, kann über sie auch dessen Secrets lesen.

Was Secrets hinzufügen, ist Trennung: Sie werden getrennt von der gewöhnlichen Konfiguration aufbewahrt, `kubectl describe` gibt ihre Werte nicht aus, und der Zugriff auf sie lässt sich gesondert regeln. Ein Container verweist auf ein Secret genauso wie auf eine ConfigMap. Füge Folgendes unterhalb von `WHOAMI_NAME` in dieselbe Liste `env` ein:

```yaml title="deployment.yaml"
            - name: API_TOKEN
              valueFrom:
                secretKeyRef:
                  name: web-secret
                  key: token
```

`kubectl describe pod` zeigt dann `API_TOKEN: <set to the key 'token' in secret 'web-secret'>` an, niemals den Wert. Noch sicherer ist es, ein Secret als Dateien einzubinden, mit `secret: {secretName: web-secret}` anstelle des Teils `configMap` eines Volumes. Umgebungsvariablen landen in Absturzberichten und in den Logs von Programmen, die ihre Umgebung ausgeben. Dateien aus einem Secret werden im Arbeitsspeicher gehalten und nie auf die Festplatte des Nodes geschrieben.

## Probier es selbst

1. Mit einem echten Wert hinterlässt `--from-literal` ihn in deinem Shell-Verlauf. Schreib das Token mit `printf 'example-token' > token.txt` in eine Datei und führe dann `kubectl create secret generic web-secret-2 --from-file=token=token.txt` aus. Vergleiche die beiden Secrets. Warum würden sie sich unterscheiden, wenn du `echo` statt `printf` verwendest?
2. Ändere `config-check.yaml` so, dass `web-secret` statt der ConfigMap eingebunden wird, und gib `/etc/web/token` aus. Lösche den alten Pod `config-check`, bevor du die Datei anwendest.
3. Lösche die ConfigMap und führe `kubectl rollout restart deployment/web` aus. Welchen Status zeigen die neuen Pods, und warum laufen die alten weiter? Wende `configmap.yaml` erneut an, um alles wiederherzustellen.

Als Nächstes: [Health Checks, Ressourcen und Namespaces](05-health-resources-and-namespaces.md).
