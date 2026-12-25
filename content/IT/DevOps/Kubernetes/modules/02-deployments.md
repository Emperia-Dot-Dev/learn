---
title: Deployments
description: Keep several copies of a Pod running, scale them, update them without downtime, and roll back.
---

# Deployments

You will rarely create a Pod yourself. You create a **Deployment**: it describes the Pods you want and how many of them, and a controller makes sure they exist. The application for the rest of this course is `traefik/whoami`, a tiny web server that answers every request with the name of the Pod that handled it, so you can always see which copy did the work.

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

Everything under `template` is a Pod manifest without its `apiVersion` and `kind`: the Deployment makes each of its Pods from it, and `replicas` says how many to keep. The image has an exact version, so that every Pod runs the same code and you decide when it changes. Apply the file, and list the Pods:

```console
$ kubectl get pods
NAME                 READY   STATUS    RESTARTS   AGE
web-95c5fff4-6k9wv   1/1     Running   0          36s
web-95c5fff4-6ttmk   1/1     Running   0          36s
web-95c5fff4-knl8b   1/1     Running   0          36s
```

## The layer in between

A Deployment does not create Pods directly. It creates a **ReplicaSet**, whose only job is to keep the right number of identical Pods running. The Pod names show the chain: the Deployment, then a suffix for the ReplicaSet, then one for the Pod. `kubectl get deployments` and `kubectl get replicasets` list the two upper levels.

## Self-healing

Delete one of the Pods, using a name from your own list, and look again:

```console
$ kubectl delete pod web-95c5fff4-6k9wv
pod "web-95c5fff4-6k9wv" deleted from default namespace
$ kubectl get pods
NAME                 READY   STATUS    RESTARTS   AGE
web-95c5fff4-6d4b6   1/1     Running   0          1s
web-95c5fff4-6ttmk   1/1     Running   0          38s
web-95c5fff4-knl8b   1/1     Running   0          38s
```

The ReplicaSet counted two Pods where three were wanted, and created one. When a node fails, the same happens to all of its Pods: they are recreated on the nodes that are left.

## Labels and selectors

How does the ReplicaSet know which Pods are its own? Not by name, but by **labels**: key-value pairs that you can attach to any object. The template gives every Pod the label `app: web`, and the `selector` says "the Pods labelled `app: web` are mine". `kubectl get pods --show-labels` displays them, and `kubectl get pods --selector app=web` lists only the Pods with that label. In the next lesson, a Service uses the same selector to find the Pods it sends traffic to.

> [!WARNING]
> The `selector` of a Deployment cannot be changed once it exists, and it must match the labels in the template. Choose labels that say what the Pods are, like `app: web`, not something that changes, like a version number.

## Scaling

Change `replicas: 3` to `replicas: 5` in the file and apply it again. Two new Pods start, and the three others are left alone. `kubectl scale deployment web --replicas=2` changes the number without the file. The file then no longer describes what is running, and the next `apply` quietly sets the number back. Keep the file as the single source of truth, and change it first.

## Rolling updates

Change the image in `deployment.yaml` to the next version, `traefik/whoami:v1.12.0`. Apply it, then follow the update:

```bash
kubectl apply --filename deployment.yaml
kubectl rollout status deployment/web
```

Kubernetes does not stop every Pod and then start new ones. It creates a second ReplicaSet from the new template and moves a few Pods at a time: start a new one, wait until it runs, stop an old one. The application keeps answering throughout. By default, at most a quarter of the Pods may be missing during the update, and at most a quarter may be extra. Afterwards, the old ReplicaSet stays, with no Pods. It remembers the previous version, which is what makes going back quick:

```console
$ kubectl get replicasets
NAME             DESIRED   CURRENT   READY   AGE
web-68f68cdb5f   5         5         5       16s
web-95c5fff4     0         0         0       90s
```

## When an update goes wrong

Set the image to a version that does not exist, `traefik/whoami:v9.9.9`, and apply:

```console
$ kubectl get pods
NAME                   READY   STATUS             RESTARTS   AGE
web-68f68cdb5f-bg96k   1/1     Running            0          48s
...
web-69df4547cd-fp5vc   0/1     ErrImagePull       0          41s
web-69df4547cd-gz2s6   0/1     ImagePullBackOff   0          41s
```

The new Pods cannot start, so the update stops there, and four old Pods keep serving. `kubectl describe pod` on one of the new Pods says why: the image was `not found`. The cleanest way back is to put `v1.12.0` back in the file and apply it. In a hurry, `kubectl rollout history deployment/web` lists the revisions, and one command returns to the previous one:

```bash
kubectl rollout undo deployment/web
```

kubectl prints a warning: the rollback changes the cluster, not your file. Correct the file as well, or the next `apply` brings the broken version back.

## Try it yourself

1. Run `kubectl get pods --watch` in a second terminal (Ctrl+C stops it). Change the image back to `v1.11.0`, apply, and watch the Pods being replaced.
2. Delete two Pods with one command, `kubectl delete pod <first> <second>`. How long does the Deployment take to recover?
3. Change the label in the template to `app: website`, but leave the selector as it is, and apply. What does the error say, and what would go wrong if Kubernetes accepted the change?

When you are done, check what you remember with the [quiz](../quizzes/quiz.md).

Next: [give the Pods a stable address](03-services-and-networking.md).
