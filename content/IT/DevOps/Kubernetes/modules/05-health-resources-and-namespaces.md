---
title: Health, resources and namespaces
description: Let the cluster notice a broken container, give each container its share of the machine, and keep applications apart.
---

# Health, resources and namespaces

So far, Kubernetes has known one thing about each container: whether its process runs. A process can run and still be useless, stuck in a loop or still loading its data. This lesson tells the cluster more: how to check the health of a container, and how much of the machine it needs.

## Probes

A **probe** is a check that the kubelet runs against a container, again and again. Two kinds matter most:

| Probe | It asks | When it fails |
| --- | --- | --- |
| Readiness | Can this container take traffic right now? | The Pod is taken out of its Services until the check passes again |
| Liveness | Is this container still working at all? | The container is restarted |

`whoami` answers on `/health` with status 200 while it is healthy. Add both probes to the container in `deployment.yaml`, below `env`:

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

Set `replicas: 3` as well, to keep the output short, and apply. By default a probe counts as failed after three failed checks in a row, so this readiness probe reacts within about 15 seconds, and the liveness probe within about 30.

To see them at work, break a Pod on purpose: a POST request to `/health` sets the status code that `whoami` answers with. Forward a port to one of the Pods, using a name from `kubectl get pods`, for example `kubectl port-forward pod/web-6d476c6cc8-sgrl9 8080:80`. In a second terminal, break that Pod, then watch what happens:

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

First the readiness probe fails: `READY` drops to `0/1`, and the Service stops sending requests to this Pod. Then the liveness probe fails, and the kubelet restarts the container. The new container answers 200 again, so the Pod becomes ready. The events in `kubectl describe pod` tell the same story: `Readiness probe failed`, `Liveness probe failed`, then `Container web failed liveness probe, will be restarted`.

> [!WARNING]
> A liveness probe should only check the container itself. If it also checks a database, a database outage makes Kubernetes restart every copy of your application, which fixes nothing. For applications that take long to start, add a `startupProbe`, so that the liveness probe leaves them alone until they are up.

## Requests and limits

A container can say how much it needs, and how much it may use at most. Add this below the probes:

```yaml title="deployment.yaml"
          resources:
            requests:
              cpu: 50m
              memory: 32Mi
            limits:
              memory: 64Mi
```

- A **request** is reserved for the container. The scheduler only places a Pod on a node with enough capacity left, and a Pod whose requests fit on no node stays `Pending`. `50m` is 50 millicores, a twentieth of a CPU core, and `Mi` means mebibytes.
- A **limit** is a ceiling. A container that wants more CPU than its limit is slowed down. A container that uses more memory than its limit is killed, and its status shows `OOMKilled`.

There is no CPU limit here, so the container may use spare CPU when the node has some. Without requests, though, the scheduler cannot know how much room a Pod needs, and one greedy container can starve its neighbours. Set requests on everything you deploy.

## Namespaces

A **namespace** is a named group of objects in a cluster. Teams and environments get their own, so that names do not clash, and permissions and quotas can be set for each. Everything so far went into `default`, and `kube-system` holds the cluster's own parts. On kind, the control plane from the first lesson runs there, as Pods:

```console
$ kubectl get pods --namespace kube-system
NAME                                         READY   STATUS    RESTARTS   AGE
coredns-559f6c778d-dpznh                     1/1     Running   0          22m
etcd-kind-control-plane                      1/1     Running   0          22m
kube-apiserver-kind-control-plane            1/1     Running   0          22m
...
```

Create a namespace with a second application in it. `kubectl create deployment` and `kubectl expose` make a Deployment and a Service without writing any files:

```bash
kubectl create namespace staging
kubectl create deployment hello --image=traefik/whoami:v1.12.0 --namespace staging
kubectl expose deployment hello --port 80 --namespace staging
```

`kubectl get pods` does not list the new Pod until you add `--namespace staging`. In a client shell, which runs in `default`, the short name fails and the name with the namespace works:

```console
/ # wget -qO- http://hello | head -1
wget: bad address 'hello'
/ # wget -qO- http://hello.staging | head -1
Hostname: hello-5b8c6ff5-b96v6
```

`kubectl config set-context --current --namespace=staging` makes `staging` the default for your commands, until you set it back to `default`. `kubectl delete namespace staging` deletes the namespace and everything in it: a quick way to clean up, and a dangerous command on a shared cluster.

> [!NOTE]
> Namespaces separate names, not networks. By default, any Pod can still connect to any other. Network policies and RBAC permissions build on namespaces to restrict that.

## Try it yourself

1. Set the CPU request to `"100"`, a hundred cores, and apply. What status does the new Pod have, what do its events say, and why do the old Pods keep running? Set it back afterwards.
2. Change the port of the liveness probe to `8080`, where nothing listens, and apply. Watch the `RESTARTS` column for two minutes. Why do the Pods count as ready all the same?
3. Create a namespace of your own, and apply `deployment.yaml` in it with `--namespace`. Why do these Pods not start?

When you have finished, delete the cluster with `kind delete cluster`, and check what you have learned with the [final quiz](../quizzes/final-quiz.md).

Next: [further reading](../resources.md).
