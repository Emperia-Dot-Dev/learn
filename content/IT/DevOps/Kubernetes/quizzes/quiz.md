---
title: Check your understanding
description: Five questions on clusters, Pods and Deployments.
type: quiz
order: 1
---

## Question 1

You created a Pod from `pod.yaml`, without a Deployment, and then deleted it with `kubectl delete pod hello`. What happens next?

- [ ] Kubernetes creates a new one, because Pods heal themselves
- [ ] The kubelet starts it again on the same node
- [x] Nothing: the Pod is gone until you apply the file again

Explanation: The kubelet restarts a *container* that crashes inside a Pod that still exists. Replacing a Pod that was deleted, or that was lost with its node, is the job of a controller such as the ReplicaSet behind a Deployment. A Pod on its own has no such owner.

## Question 2

Which of these belong to the control plane?

- [x] The API server
- [x] The scheduler
- [x] etcd
- [ ] The kubelet
- [ ] The container runtime

Explanation: The control plane stores the desired state (etcd), receives every request (the API server) and decides where Pods run (the scheduler). The kubelet and the container runtime run on every node, where they start and watch the containers.

## Question 3

How does a ReplicaSet find the Pods it is responsible for?

- [ ] By the beginning of their names
- [x] By their labels, which must match its selector
- [ ] By the node they run on

Explanation: The ReplicaSet's name appears in the Pod names only to help people read them. Kubernetes goes by labels: the selector `app: web` means "the Pods labelled `app: web`". That is also why the selector must match the labels in the template.

## Question 4

You run `kubectl scale deployment web --replicas=5`, but `deployment.yaml` still says `replicas: 3`. What happens at the next `kubectl apply --filename deployment.yaml`?

- [ ] Nothing: the cluster keeps 5 Pods, because the last command wins
- [x] The Deployment goes back to 3 Pods
- [ ] kubectl refuses the file, because it disagrees with the cluster

Explanation: `apply` makes the cluster match the file, and the file says 3. Change the file first, and you never have to remember what was changed by hand.

## Question 5

You apply a new image tag that does not exist. Which statements are true?

- [x] The new Pods show `ErrImagePull` or `ImagePullBackOff`
- [x] Most of the old Pods keep running and answering requests
- [ ] Kubernetes stops all the old Pods first, so the application is down
- [x] `kubectl rollout undo deployment/web` returns to the previous version

Explanation: A rolling update replaces Pods a few at a time, and only removes old ones while enough Pods are available. When the new Pods never start, the update stops halfway, with the old version still serving. After an `undo`, put the working version back in the file as well.
