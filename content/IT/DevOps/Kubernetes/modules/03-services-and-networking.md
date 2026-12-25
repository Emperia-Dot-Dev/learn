---
title: Services and networking
description: Give a group of Pods one stable name, find it by DNS, and reach it from your own machine.
---

# Services and networking

Every Pod gets its own IP address, which `kubectl get pods --output wide` shows. But Pods are replaced all the time, and each replacement gets a new address. Nobody wants to keep a list of addresses up to date: you need one address that stays put.

## A Service

A **Service** gives a group of Pods one stable name and IP address, and spreads the connections across them. It finds its Pods with a label selector, exactly as the ReplicaSet does:

```yaml title="service.yaml"
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 80
```

`port` is where the Service listens, and `targetPort` is the port of the containers it forwards to. They are often the same, but they do not have to be. Apply the file, and list the Services:

```console
$ kubectl get services
NAME         TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)   AGE
kubernetes   ClusterIP   10.96.0.1      <none>        443/TCP   7m37s
web          ClusterIP   10.96.237.27   <none>        80/TCP    0s
```

`ClusterIP` is the default type: an address that only works inside the cluster. The `kubernetes` Service is the API server itself. Behind the Service, Kubernetes keeps a list of the matching Pods that are ready for traffic, and updates it whenever a Pod comes or goes. `kubectl get endpointslices --selector kubernetes.io/service-name=web` shows that list.

## Finding a Service by name

Inside the cluster, every Service has a DNS name. To try it, start a temporary Pod with a shell:

```bash
kubectl run client --rm --stdin --tty --image=busybox:1.37 --restart=Never -- sh
```

`kubectl run` creates a single Pod, much like `docker run` creates a container. `--rm` deletes it when you leave, `--stdin --tty` connects it to your terminal, and `--restart=Never` stops Kubernetes from restarting it. kubectl first warns that the session is recorded in the container's logs, which is expected. Then ask the Service a few times:

```console
/ # wget -qO- http://web | head -1
Hostname: web-68f68cdb5f-mszp9
/ # wget -qO- http://web | head -1
Hostname: web-68f68cdb5f-lmwpc
```

The name `web` leads to the Service, and each new connection can land on a different Pod. Leave out `| head -1` to see the whole reply. Type `exit` when you are done, and the Pod is deleted. The short name works from Pods in the same namespace. The full name is `web.default.svc.cluster.local`: the Service, its namespace, then a fixed ending. It is the same idea as service names in Docker Compose, with load balancing over the copies added.

## Reaching the cluster from your machine

A cluster IP does not work outside the cluster. There are several ways to reach a Service from your own browser or `curl`. **Port forwarding** connects a port on your machine to the Service, for as long as the command runs:

```console
$ kubectl port-forward service/web 8080:80
Forwarding from 127.0.0.1:8080 -> 80
Forwarding from [::1]:8080 -> 80
```

Open <http://localhost:8080>, or run `curl http://localhost:8080` in a second terminal. As with `--publish` in Docker, your port comes first. Press Ctrl+C to stop. Port forwarding chooses one Pod and sends everything to it, so the hostname in the reply does not change. It is a tool for debugging, not the way users reach an application.

A Service of type **NodePort** opens the same port on every node, in the range 30000 to 32767, and forwards it to the Pods:

```yaml title="service.yaml" {2,8}
spec:
  type: NodePort
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 80
      nodePort: 30080
```

After an `apply`, `kubectl get service web` shows the port as `80:30080/TCP`. On a real cluster, you would now use the address of any node. With kind, the node is a Docker container whose ports are not published on your machine, so ask from inside it: `docker exec kind-control-plane curl -s http://localhost:30080`.

To open node ports in your browser, kind must publish them when it creates the cluster, with [extra port mappings](https://kind.sigs.k8s.io/docs/user/configuration/#extra-port-mappings). On a cloud provider, a Service of type **LoadBalancer** gets a real load balancer, with a public address, in front of the nodes. kind has no cloud to ask, so its `EXTERNAL-IP` stays `<pending>`.

## A short look at Ingress

A website usually has one public entrance that sends each request to the right Service, by host name or by path. In Kubernetes, those rules are an **Ingress**:

```yaml title="ingress.yaml"
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web
spec:
  rules:
    - host: web.example.com
      http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web
                port:
                  number: 80
```

An Ingress is only a list of rules. An **Ingress controller**, a web server running in the cluster, reads them and does the routing. kind does not install one, so this file has no effect there. Cloud clusters, and some local ones such as k3s, come with a controller.

> [!NOTE]
> The Ingress API is frozen. It keeps working, but new features go into its successor, the [Gateway API](https://gateway-api.sigs.k8s.io/). You will meet both in real clusters.

## Try it yourself

1. Set `replicas: 1` in `deployment.yaml`, apply it, and ask the Service a few times from the client Pod. What changes? Set it back to 5 afterwards.
2. Change `targetPort` to `8080` in `service.yaml` and apply it. What does `wget` say now, and why? Change it back.
3. Apply `ingress.yaml` and run `kubectl get ingress`. Why is the `ADDRESS` column empty?

Next: [configure the application without rebuilding it](04-configuration-and-secrets.md).
