---
title: Further reading
---

# Further reading

## Official documentation

- [Kubernetes documentation](https://kubernetes.io/docs/home/): the reference for everything in this course.
- [kubectl quick reference](https://kubernetes.io/docs/reference/kubectl/quick-reference/): the commands you will use every day, on one page.
- [kind](https://kind.sigs.k8s.io/): creating clusters with several nodes, publishing ports, and loading your own images.
- [Probes](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/) and [resource management](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/): every option of the last lesson.

## Going further

- [Good practices for Secrets](https://kubernetes.io/docs/concepts/security/secrets-good-practices/): encryption at rest, and who should be allowed to read what.
- [RBAC](https://kubernetes.io/docs/reference/access-authn-authz/rbac/) and [network policies](https://kubernetes.io/docs/concepts/services-networking/network-policies/): restrict who can change the cluster, and which Pods can talk to each other.
- [Gateway API](https://gateway-api.sigs.k8s.io/): the successor of Ingress, for routing traffic into the cluster.
- [Kustomize](https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/) and [Helm](https://helm.sh/docs/): two ways to manage the manifests of one application across several environments.

## Practise without installing anything

- [Killercoda Kubernetes playground](https://killercoda.com/playgrounds/scenario/kubernetes): a free cluster in the browser, for an hour at a time.
