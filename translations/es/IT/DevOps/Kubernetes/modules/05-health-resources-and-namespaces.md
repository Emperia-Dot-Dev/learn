---
translationOf: f0f163ea058c
title: Salud, recursos y namespaces
description: Deja que el clúster detecte un contenedor averiado, da a cada contenedor su parte de la máquina y mantén separadas las aplicaciones.
---

# Salud, recursos y namespaces

Hasta ahora, Kubernetes sabía una sola cosa de cada contenedor: si su proceso está en ejecución. Un proceso puede estar en ejecución y aun así no servir para nada, atascado en un bucle o todavía cargando sus datos. En esta lección le cuentas más al clúster: cómo comprobar la salud de un contenedor y cuánta máquina necesita.

## Sondas

Una **sonda** (probe) es una comprobación que el kubelet ejecuta sobre un contenedor una y otra vez. Hay dos tipos que importan más que el resto:

| Sonda | Pregunta | Cuando falla |
| --- | --- | --- |
| Readiness | ¿Puede este contenedor recibir tráfico ahora mismo? | El Pod sale de sus Services hasta que la comprobación vuelve a pasar |
| Liveness | ¿Sigue funcionando este contenedor? | El contenedor se reinicia |

`whoami` responde en `/health` con el código 200 mientras está sano. Añade las dos sondas al contenedor en `deployment.yaml`, debajo de `env`:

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

Pon también `replicas: 3`, para que la salida sea breve, y aplica. De forma predeterminada, una sonda se considera fallida después de tres comprobaciones fallidas seguidas, así que esta sonda de readiness reacciona en unos 15 segundos, y la de liveness en unos 30.

Para verlas en acción, estropea un Pod a propósito: una solicitud POST a `/health` fija el código de estado con el que responde `whoami`. Reenvía un puerto a uno de los Pods, con un nombre que te dé `kubectl get pods`, por ejemplo `kubectl port-forward pod/web-6d476c6cc8-sgrl9 8080:80`. En una segunda terminal, estropea ese Pod y observa lo que pasa:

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

Primero falla la sonda de readiness: `READY` baja a `0/1`, y el Service deja de enviar solicitudes a este Pod. Después falla la sonda de liveness, y el kubelet reinicia el contenedor. El contenedor nuevo vuelve a responder 200, así que el Pod pasa a estar listo. Los eventos de `kubectl describe pod` cuentan la misma historia: `Readiness probe failed`, `Liveness probe failed` y, por último, `Container web failed liveness probe, will be restarted`.

> [!WARNING]
> Una sonda de liveness solo debería comprobar el propio contenedor. Si también comprueba una base de datos, una caída de la base de datos hace que Kubernetes reinicie todas las copias de tu aplicación, y eso no arregla nada. Para las aplicaciones que tardan en arrancar, añade una `startupProbe`, para que la sonda de liveness las deje en paz hasta que estén en marcha.

## Requests y límites

Un contenedor puede indicar cuánto necesita y cuánto puede usar como máximo. Añade esto debajo de las sondas:

```yaml title="deployment.yaml"
          resources:
            requests:
              cpu: 50m
              memory: 32Mi
            limits:
              memory: 64Mi
```

- Un **request** queda reservado para el contenedor. El scheduler solo coloca un Pod en un nodo al que le quede capacidad suficiente, y un Pod cuyos requests no caben en ningún nodo se queda en `Pending`. `50m` son 50 milicores, la vigésima parte de un núcleo de CPU, y `Mi` significa mebibytes.
- Un **límite** es un techo. Un contenedor que quiere más CPU que su límite se ralentiza. Un contenedor que usa más memoria que su límite se detiene a la fuerza, y su estado muestra `OOMKilled`.

Aquí no hay límite de CPU, así que el contenedor puede usar la CPU que le sobre al nodo. Sin requests, en cambio, el scheduler no puede saber cuánto espacio necesita un Pod, y un contenedor glotón puede dejar sin recursos a sus vecinos. Pon requests a todo lo que despliegues.

## Namespaces

Un **namespace** es un grupo de objetos con nombre dentro de un clúster. Cada equipo y cada entorno tiene el suyo, para que los nombres no choquen y se puedan definir permisos y cuotas para cada uno. Todo lo que has creado hasta ahora ha ido a `default`, y `kube-system` contiene las partes del propio clúster. En kind, el plano de control de la primera lección se ejecuta ahí, como Pods:

```console
$ kubectl get pods --namespace kube-system
NAME                                         READY   STATUS    RESTARTS   AGE
coredns-559f6c778d-dpznh                     1/1     Running   0          22m
etcd-kind-control-plane                      1/1     Running   0          22m
kube-apiserver-kind-control-plane            1/1     Running   0          22m
...
```

Crea un namespace con una segunda aplicación dentro. `kubectl create deployment` y `kubectl expose` crean un Deployment y un Service sin escribir ningún archivo:

```bash
kubectl create namespace staging
kubectl create deployment hello --image=traefik/whoami:v1.12.0 --namespace staging
kubectl expose deployment hello --port 80 --namespace staging
```

`kubectl get pods` no muestra el Pod nuevo hasta que añades `--namespace staging`. En una shell cliente, que se ejecuta en `default`, el nombre corto falla y el nombre con el namespace funciona:

```console
/ # wget -qO- http://hello | head -1
wget: bad address 'hello'
/ # wget -qO- http://hello.staging | head -1
Hostname: hello-5b8c6ff5-b96v6
```

`kubectl config set-context --current --namespace=staging` hace que `staging` sea el namespace predeterminado de tus comandos, hasta que vuelvas a poner `default`. `kubectl delete namespace staging` elimina el namespace y todo lo que contiene: una forma rápida de limpiar, y un comando peligroso en un clúster compartido.

> [!NOTE]
> Los namespaces separan nombres, no redes. De forma predeterminada, cualquier Pod puede seguir conectándose a cualquier otro. Las políticas de red y los permisos de RBAC se apoyan en los namespaces para restringirlo.

## Pruébalo tú

1. Pon el request de CPU a `"100"`, cien núcleos, y aplica. ¿Qué estado tiene el Pod nuevo, qué dicen sus eventos, y por qué siguen en ejecución los Pods antiguos? Después, deja el valor como estaba.
2. Cambia el puerto de la sonda de liveness a `8080`, donde no escucha nada, y aplica. Observa la columna `RESTARTS` durante dos minutos. ¿Por qué los Pods cuentan como listos de todos modos?
3. Crea un namespace propio y aplica `deployment.yaml` en él con `--namespace`. ¿Por qué no arrancan estos Pods?

Cuando hayas terminado, elimina el clúster con `kind delete cluster` y comprueba lo que has aprendido con el [cuestionario final](../quizzes/final-quiz.md).

Siguiente: [para seguir leyendo](../resources.md).
