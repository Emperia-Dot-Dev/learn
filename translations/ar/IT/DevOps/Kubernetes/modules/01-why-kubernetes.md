---
translationOf: 307c2d8c64c3
title: لماذا Kubernetes
description: ما يقدمه لك العنقود، وكيف تشغّل عنقودًا على جهازك، وكيف تبدأ أول Pod لك.
---

# لماذا Kubernetes

مع Docker تعطي جهازًا واحدًا تعليمات: شغّل هذه الحاوية، وأوقف تلك. وإذا تعطلت العملية التي في داخلها، تبقى الحاوية متوقفة ما لم تضبط سياسة لإعادة التشغيل (restart policy). وإذا تعطل الجهاز، ضاع كل ما عليه إلى أن ينتبه أحد.

يقلب Kubernetes هذه المعادلة. فأنت لا تخبره بما *يفعله*، بل بما يجب أن *يوجد*: لا تقول «شغّل ثلاث حاويات من هذه الصورة»، بل «يجب أن تعمل ثلاث حاويات من هذه الصورة». هذه الجملة هي **الحالة المرغوبة** (desired state). يحفظها Kubernetes، ويقارنها بما يعمل فعلًا، ويسد أي فجوة يجدها، مرة بعد مرة. فإذا تعطلت حاوية أو اختفى جهاز، بدأت حاوية بديلة في مكان آخر. وهذا ما يُقصد به **الإصلاح الذاتي** (self-healing): لا شيء يُصلَح، بل تُستبدل الأجزاء المعطلة.

## أجزاء العنقود

| الجزء | يعمل على | ما يفعله |
| --- | --- | --- |
| خادم API (API server) | مستوى التحكم (control plane) | الباب الأمامي. يتواصل معه `kubectl` وكل الأجزاء الأخرى |
| etcd | مستوى التحكم | قاعدة بيانات تحفظ الحالة المرغوبة |
| المجدول (scheduler) | مستوى التحكم | يختار عقدة لكل Pod جديد |
| مدير المتحكمات (controller manager) | مستوى التحكم | يشغّل حلقات المقارنة والإصلاح |
| kubelet | كل عقدة (node) | يشغّل الحاويات على عقدته، ويراقبها |
| بيئة تشغيل الحاويات (container runtime) | كل عقدة | تشغّل الحاويات، كما يفعل Docker على جهازك |

على الحاسوب المحمول يتسع كل هذا لجهاز واحد. أما في بيئة الإنتاج (production) فيُخصَّص لمستوى التحكم عادةً ثلاثة أجهزة، حتى لا يتوقف العنقود (cluster) إذا فُقد أحدها.

## عنقود على جهازك

تستخدم هذه الدورة **kind**، وهو اختصار لعبارة *Kubernetes in Docker*. يشغّل عنقودًا كاملًا داخل حاوية Docker، والتخلص منه سريع كإنشائه. ثبّت برنامجين: [kubectl](https://kubernetes.io/docs/tasks/tools/)، وهو عميل سطر الأوامر لكل عناقيد Kubernetes، و[kind](https://kind.sigs.k8s.io/docs/user/quick-start/#installation) نفسه. ثم نفّذ ما يلي وDocker يعمل:

```bash
kind create cluster
```

يشغّل kind حاوية اسمها `kind-control-plane`، ويضبط `kubectl` ليتواصل معها. تستغرق المرة الأولى بضع دقائق، لأنه ينزّل صورة العقدة. تحقق من أن العنقود يستجيب:

```console
$ kubectl get nodes
NAME                 STATUS   ROLES           AGE   VERSION
kind-control-plane   Ready    control-plane   95s   v1.37.0
```

عقدة واحدة تكفي للتعلم: فهي تشغّل مستوى التحكم، وتطبيقاتك أيضًا.

> [!NOTE]
> يمنحك minikube وk3d وخيار Kubernetes في إعدادات Docker Desktop عنقودًا محليًا أيضًا. ويختلف كل منها في طريقة إنشاء العنقود، لا في طريقة استخدامه: أوامر `kubectl` في هذه الدورة تعمل بالطريقة نفسها عليها جميعًا.

## أول Pod لك

لا يشغّل Kubernetes حاويات مجردة. أصغر شيء يشغّله هو **Pod**: حاوية واحدة، أو بضع حاويات مرتبطة ارتباطًا وثيقًا وتتشارك عنوان شبكة واحدًا. وتصفه في ملف YAML يُسمى **ملف التعريف** (manifest):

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

يحدد `apiVersion` و`kind` نوع هذا الكائن، ويعطيه `metadata` اسمًا، ويصف `spec` الحالة المرغوبة. وكل ملف تعريف يحتوي على هذه الأجزاء الأربعة. أرسله إلى العنقود:

```console
$ kubectl apply --filename pod.yaml
pod/hello created
$ kubectl get pods
NAME    READY   STATUS    RESTARTS   AGE
hello   1/1     Running   0          72s
```

يعني `apply` «اجعل العنقود مطابقًا لهذا الملف»: ينشئ ما ينقص ويغيّر ما يختلف، لذا يمكنك تنفيذه من جديد بعد كل تعديل. والصيغة المختصرة للخيار `--filename` هي `-f`. إذا كانت الحالة ما زالت `ContainerCreating`، فالصورة قيد التنزيل؛ اسأل مرة أخرى بعد لحظة.

## التواصل مع العنقود

لكل أوامر `kubectl` الشكل نفسه: فعل، ثم نوع كائن، وغالبًا اسم.

```bash
kubectl get pods --output wide     # list, with each Pod's node and IP address
kubectl describe pod hello         # every detail, and the recent events
kubectl logs hello                 # what the container printed
kubectl exec hello -- nginx -v     # run a command inside the container
```

كل ما بعد `--` هو الأمر الذي يُنفَّذ داخل الحاوية، وليس خيارًا من خيارات `kubectl`. وعندما لا يبدأ Pod، انظر أولًا في مخرجات `describe`، فالأحداث (events) في نهايتها تروي قصته:

```text
Events:
  Type    Reason     Age   From               Message
  ----    ------     ----  ----               -------
  Normal  Scheduled  73s   default-scheduler  Successfully assigned default/hello to kind-control-plane
  Normal  Pulling    73s   kubelet            spec.containers{nginx}: Pulling image "nginx:alpine"
  ...
  Normal  Started    37s   kubelet            spec.containers{nginx}: Container started
```

يمكنك أن ترى أجزاء العنقود وهي تعمل: اختار المجدول عقدة، ثم نزّل kubelet على تلك العقدة الصورة وشغّل الحاوية.

## Pod وحده لا يتعافى

```console
$ kubectl delete pod hello
pod "hello" deleted from default namespace
$ kubectl get pods
No resources found in default namespace.
```

لا شيء يعيده. يعيد kubelet تشغيل الحاوية التي تتعطل داخل Pod، لكن عندما يُحذف Pod نفسه، أو تتعطل عقدته، لا أحد ينشئ Pod جديدًا. ولهذا يحتاج Pod إلى مالك يراقبه باستمرار.

## جرّب بنفسك

1. طبّق `pod.yaml` من جديد ونفّذ `kubectl get pods --output wide`. على أي عقدة يوجد Pod، وأي عنوان IP حصل عليه؟
2. انسخ `pod.yaml` إلى `pod2.yaml`، وغيّر `name: hello` إلى `name: hello2` في النسخة، ثم طبّقها. كم Pod لديك الآن؟ ولماذا لم يتأثر الأول؟
3. افتح صدفة (shell) في الحاوية باستخدام `kubectl exec --stdin --tty hello -- sh`، ونفّذ `hostname`. من أين يأتي هذا الاسم؟ اكتب `exit` للخروج.

عندما تنتهي، احذفهما معًا بالأمر `kubectl delete pod hello hello2`.

التالي: [إبقاء Pods تعمل باستخدام Deployments](02-deployments.md).
