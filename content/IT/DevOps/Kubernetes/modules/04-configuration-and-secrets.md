---
title: Configuration and Secrets
description: Pass settings and passwords to containers as environment variables or files, without rebuilding the image.
---

# Configuration and Secrets

The same image should run in development, in testing and in production. What changes between them is the configuration: a name, an address, a password. With Docker, you passed those with `--env`. In Kubernetes, you store them in the cluster as **ConfigMaps** and **Secrets**, and the Pods refer to them.

## A ConfigMap

A ConfigMap is a set of keys and values. A value can be a short word or a whole file:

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

The `|` starts a block of text that keeps its line breaks, which is how you write a file into YAML. Apply it, then read it back with `kubectl describe configmap web-config`.

## As environment variables

`whoami` reads a variable called `WHOAMI_NAME` and includes it in its reply. Add an `env` section to the container in `deployment.yaml`, below `ports`:

```yaml title="deployment.yaml"
          env:
            - name: WHOAMI_NAME
              valueFrom:
                configMapKeyRef:
                  name: web-config
                  key: name
```

Apply it. The template has changed, so the Deployment rolls out new Pods. Then ask from a client shell, as in the last lesson:

```console
/ # wget -qO- http://web | head -2
Name: blue
Hostname: web-ff87bcc6b-r5lgl
```

Now change `blue` to `green` in `configmap.yaml`, apply it, and ask again. The reply still says `blue`. A process receives its environment variables when it starts, and these containers started before the change. `kubectl rollout restart deployment/web` replaces the Pods, a few at a time as in any rolling update, and then the reply says `green`. A ConfigMap change never reaches environment variables by itself.

## As files

Applications that read a configuration file can get it from a ConfigMap too. Mount the ConfigMap as a volume, and each key becomes a file. This small Pod prints what it finds:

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

Apply it, wait a few seconds, and read what it printed:

```console
$ kubectl logs config-check
name
settings.json
{"theme": "dark", "pageSize": 20}
```

`volumes` says where the data comes from, and `volumeMounts` says where it appears in the container. Unlike environment variables, mounted files are updated when the ConfigMap changes, after a delay of about a minute. The application still has to read the file again to notice.

## Secrets

A **Secret** works like a ConfigMap, but is meant for passwords, tokens and keys. Create one from the command line, then look at what is stored:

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
> Base64 is an encoding, not encryption: anyone who can read the Secret can read the value. By default, Secrets are not even encrypted inside the cluster's database. Never commit a Secret manifest to Git, and give permission to read Secrets to as few people and programs as possible. Anyone who may create Pods in a namespace can read its Secrets through them.

What Secrets add is separation: they are kept apart from ordinary configuration, `kubectl describe` does not print their values, and access to them can be controlled on its own. A container refers to a Secret as it does to a ConfigMap. Add this below `WHOAMI_NAME`, in the same `env` list:

```yaml title="deployment.yaml"
            - name: API_TOKEN
              valueFrom:
                secretKeyRef:
                  name: web-secret
                  key: token
```

`kubectl describe pod` then shows `API_TOKEN: <set to the key 'token' in secret 'web-secret'>`, never the value. Mounting a Secret as files is safer still, with `secret: {secretName: web-secret}` in place of the `configMap` part of a volume. Environment variables end up in crash reports, and in the logs of programs that print their environment. Files from a Secret are kept in memory, and never written to the node's disk.

## Try it yourself

1. With a real value, `--from-literal` leaves it in your shell history. Write the token to a file with `printf 'example-token' > token.txt`, then run `kubectl create secret generic web-secret-2 --from-file=token=token.txt`. Compare the two Secrets. Why would `echo` instead of `printf` make them differ?
2. Change `config-check.yaml` to mount `web-secret` instead of the ConfigMap, and print `/etc/web/token`. Delete the old `config-check` Pod before you apply it.
3. Delete the ConfigMap and run `kubectl rollout restart deployment/web`. What status do the new Pods show, and why do the old ones keep running? Apply `configmap.yaml` again to recover.

Next: [health checks, resources and namespaces](05-health-resources-and-namespaces.md).
