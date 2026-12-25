---
title: Why Kubernetes
description: What a cluster does for you, how to run one on your own machine, and how to start your first Pod.
---

# Why Kubernetes

With Docker, you give one machine instructions: start this container, stop that one. If the process inside crashes, the container stays stopped unless you set a restart policy. If the machine fails, everything on it is gone until somebody notices.

Kubernetes turns this around. You do not tell it what to *do*, you tell it what should *exist*: not "start three containers from this image", but "three containers from this image should be running". That sentence is a **desired state**. Kubernetes stores it, compares it with what really runs, and closes any gap it finds, again and again. If a container crashes or a machine disappears, a replacement starts somewhere else. This is what people mean by **self-healing**: nothing is repaired, broken parts are replaced.

## The parts of a cluster

| Part | Runs on | What it does |
| --- | --- | --- |
| API server | Control plane | The front door. `kubectl` and every other part talk to it |
| etcd | Control plane | A database that stores the desired state |
| Scheduler | Control plane | Chooses a node for each new Pod |
| Controller manager | Control plane | Runs the loops that compare and fix |
| kubelet | Every node | Starts the containers on its node, and keeps an eye on them |
| Container runtime | Every node | Runs the containers, as Docker does on your machine |

On a laptop, all of this fits on one machine. In production, the control plane usually has three machines to itself, so that losing one does not stop the cluster.

## A cluster on your machine

This course uses **kind**, short for *Kubernetes in Docker*. It runs a whole cluster inside a Docker container, and is as quick to throw away as to create. Install two programs: [kubectl](https://kubernetes.io/docs/tasks/tools/), the command-line client for every Kubernetes cluster, and [kind](https://kind.sigs.k8s.io/docs/user/quick-start/#installation) itself. Then, with Docker running:

```bash
kind create cluster
```

kind starts a container called `kind-control-plane` and sets up `kubectl` to talk to it. The first time takes a few minutes, because it downloads the node image. Check that the cluster answers:

```console
$ kubectl get nodes
NAME                 STATUS   ROLES           AGE   VERSION
kind-control-plane   Ready    control-plane   95s   v1.37.0
```

A single node is enough to learn with: it runs the control plane, and your applications as well.

> [!NOTE]
> minikube, k3d and the Kubernetes option in the settings of Docker Desktop also give you a local cluster. They differ in how you create the cluster, not in how you use it: the `kubectl` commands in this course work the same on all of them.

## Your first Pod

Kubernetes does not run bare containers. The smallest thing it runs is a **Pod**: one container, or a few that belong closely together and share a network address. You describe it in a YAML file called a **manifest**:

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

`apiVersion` and `kind` say what sort of object this is, `metadata` gives it a name, and `spec` describes the desired state. Every manifest has these four parts. Send it to the cluster:

```console
$ kubectl apply --filename pod.yaml
pod/hello created
$ kubectl get pods
NAME    READY   STATUS    RESTARTS   AGE
hello   1/1     Running   0          72s
```

`apply` means "make the cluster match this file": it creates what is missing and changes what differs, so you can run it again after every edit. The short form of `--filename` is `-f`. If the status still says `ContainerCreating`, the image is being downloaded; ask again in a moment.

## Talking to the cluster

Every `kubectl` command has the same shape: a verb, a type of object, and often a name.

```bash
kubectl get pods --output wide     # list, with each Pod's node and IP address
kubectl describe pod hello         # every detail, and the recent events
kubectl logs hello                 # what the container printed
kubectl exec hello -- nginx -v     # run a command inside the container
```

Everything after `--` is the command to run in the container, not an option for `kubectl`. When a Pod does not start, look at `describe` first. The events at the end tell its story:

```text
Events:
  Type    Reason     Age   From               Message
  ----    ------     ----  ----               -------
  Normal  Scheduled  73s   default-scheduler  Successfully assigned default/hello to kind-control-plane
  Normal  Pulling    73s   kubelet            spec.containers{nginx}: Pulling image "nginx:alpine"
  ...
  Normal  Started    37s   kubelet            spec.containers{nginx}: Container started
```

You can watch the parts of the cluster at work: the scheduler chose a node, then the kubelet on that node pulled the image and started the container.

## A Pod alone does not heal

```console
$ kubectl delete pod hello
pod "hello" deleted from default namespace
$ kubectl get pods
No resources found in default namespace.
```

Nothing brings it back. The kubelet restarts a container that crashes inside a Pod, but when the Pod itself is deleted, or its node fails, nobody creates a new one. For that, a Pod needs an owner that keeps watch over it.

## Try it yourself

1. Apply `pod.yaml` again and run `kubectl get pods --output wide`. Which node is the Pod on, and which IP address did it get?
2. Copy `pod.yaml` to `pod2.yaml`, change `name: hello` to `name: hello2` in the copy, and apply it. How many Pods are there now, and why was the first one left alone?
3. Open a shell in the container with `kubectl exec --stdin --tty hello -- sh`, and run `hostname`. Where does that name come from? Type `exit` to leave.

When you are done, delete both Pods with `kubectl delete pod hello hello2`.

Next: [keep Pods running with Deployments](02-deployments.md).
