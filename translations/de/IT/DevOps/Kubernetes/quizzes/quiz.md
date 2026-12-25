---
translationOf: 25b8d77caad5
title: Prüfe dein Wissen
description: Fünf Fragen zu Clustern, Pods und Deployments.
---

## Question 1

Du hast aus `pod.yaml` einen Pod erstellt, ohne Deployment, und ihn dann mit `kubectl delete pod hello` gelöscht. Was passiert danach?

- [ ] Kubernetes erstellt einen neuen, weil Pods sich selbst heilen
- [ ] Das kubelet startet ihn auf demselben Node erneut
- [x] Nichts: Der Pod ist weg, bis du die Datei erneut anwendest

Explanation: Das kubelet startet einen *Container* neu, der innerhalb eines noch existierenden Pods abstürzt. Einen Pod zu ersetzen, der gelöscht wurde oder mit seinem Node verloren ging, ist die Aufgabe eines Controllers, etwa des ReplicaSets hinter einem Deployment. Ein Pod allein hat keinen solchen Besitzer.

## Question 2

Welche dieser Teile gehören zur Control Plane?

- [x] Der API-Server
- [x] Der Scheduler
- [x] etcd
- [ ] Das kubelet
- [ ] Die Container-Runtime

Explanation: Die Control Plane speichert den gewünschten Zustand (etcd), nimmt jede Anfrage entgegen (der API-Server) und entscheidet, wo Pods laufen (der Scheduler). Das kubelet und die Container-Runtime laufen auf jedem Node und starten und überwachen dort die Container.

## Question 3

Wie findet ein ReplicaSet die Pods, für die es zuständig ist?

- [ ] Über den Anfang ihrer Namen
- [x] Über ihre Labels, die zu seinem Selektor passen müssen
- [ ] Über den Node, auf dem sie laufen

Explanation: Der Name des ReplicaSets steht nur in den Pod-Namen, damit Menschen sie leichter lesen können. Kubernetes richtet sich nach den Labels: Der Selektor `app: web` bedeutet „die Pods mit dem Label `app: web`“. Deshalb muss der Selektor auch zu den Labels im Template passen.

## Question 4

Du führst `kubectl scale deployment web --replicas=5` aus, aber in `deployment.yaml` steht noch `replicas: 3`. Was passiert beim nächsten `kubectl apply --filename deployment.yaml`?

- [ ] Nichts: Der Cluster behält 5 Pods, weil der letzte Befehl gewinnt
- [x] Das Deployment geht zurück auf 3 Pods
- [ ] kubectl weist die Datei zurück, weil sie nicht zum Cluster passt

Explanation: `apply` bringt den Cluster auf den Stand der Datei, und in der Datei steht 3. Ändere zuerst die Datei, dann musst du dir nie merken, was von Hand geändert wurde.

## Question 5

Du wendest ein neues Image-Tag an, das es nicht gibt. Welche Aussagen stimmen?

- [x] Die neuen Pods zeigen `ErrImagePull` oder `ImagePullBackOff`
- [x] Die meisten alten Pods laufen weiter und beantworten Anfragen
- [ ] Kubernetes stoppt zuerst alle alten Pods, die Anwendung ist also nicht erreichbar
- [x] `kubectl rollout undo deployment/web` kehrt zur vorherigen Version zurück

Explanation: Ein Rolling Update ersetzt Pods ein paar auf einmal und entfernt alte nur, solange genug Pods verfügbar sind. Starten die neuen Pods nie, bleibt das Update auf halbem Weg stehen, und die alte Version bedient weiter die Anfragen. Schreib nach einem `undo` die funktionierende Version auch wieder in die Datei.
