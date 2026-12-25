---
title: Final quiz
description: Rollouts, Services, configuration, Secrets, probes and resources. Finish the lessons first.
type: quiz
order: 2
---

## The old ReplicaSet

After a rolling update, `kubectl get replicasets` still lists the old ReplicaSet, with 0 Pods. Why does Kubernetes keep it?

- [ ] It is a leftover that you should delete by hand
- [x] It holds the previous version, so that a rollback only has to scale it up again
- [ ] It still answers requests from clients that use the old version

Explanation: A ReplicaSet with 0 Pods runs nothing and serves no one. It is kept so that `kubectl rollout undo` can bring the previous template back in seconds.

## Ports of a Service

The containers listen on port 3000. Other Pods should reach the Service on port 80. Which `ports` section is right?

- [ ] Service port 3000, container port 80

  ```yaml
  ports:
    - port: 3000
      targetPort: 80
  ```

- [x] Service port 80, container port 3000

  ```yaml
  ports:
    - port: 80
      targetPort: 3000
  ```

Explanation: `port` is where the Service listens, and `targetPort` is where the containers listen. With the first version, clients would have to use port 3000, and the Service would forward to a port where nothing answers.

## Across namespaces

A Pod in the namespace `default` needs the Service `api` in the namespace `shop`, on port 80. Which addresses work?

- [x] `http://api.shop`
- [x] `http://api.shop.svc.cluster.local`
- [ ] `http://api`
- [ ] `http://localhost`

Explanation: The short name `api` is looked up in the Pod's own namespace, `default`, where there is no such Service. Adding the namespace, or using the full name, finds it. `localhost` is always the Pod itself.

## A changed ConfigMap

A Deployment reads `WHOAMI_NAME` from a ConfigMap. You change the value in the ConfigMap and apply it, but the application still shows the old value. What fixes it?

- [ ] Applying the ConfigMap a second time
- [x] `kubectl rollout restart deployment/web`
- [ ] Waiting a minute, until the kubelet updates the variable

Explanation: A process receives its environment variables when it starts, so only new containers see the new value. Waiting helps for a ConfigMap mounted as files, which the kubelet updates after about a minute, but never for environment variables.

## Secrets

Which statements about Secrets are true?

- [x] Anyone who can read the Secret can decode its values
- [ ] Base64 makes it safe to commit a Secret manifest to Git
- [x] Mounting a Secret as files keeps the value out of the environment of the process
- [ ] `kubectl describe secret` prints the values in clear text

Explanation: Base64 is an encoding, and `base64 --decode` reverses it without any key. That is why access to Secrets must be limited, and why manifests with Secrets stay out of Git. `kubectl describe` shows only the size of each value.

## Probes and resources

Which statements are true?

- [x] A failing readiness probe takes the Pod out of its Services, without restarting it
- [ ] A failing liveness probe takes the Pod out of its Services, but never restarts it
- [x] A Pod whose CPU request fits on no node stays `Pending`
- [ ] A container that uses more memory than its limit is slowed down until it uses less

Explanation: Readiness decides whether a Pod receives traffic, and liveness whether its container is restarted. The scheduler places Pods by their requests, so a request that no node can satisfy leaves the Pod waiting. Going over the CPU limit slows a container down, but going over the memory limit gets it killed, with the reason `OOMKilled`.
