---
translationOf: c499e0d0c20c
title: Deployments
description: أبقِ عدة نسخ من Pod تعمل، وغيّر عددها، وحدّثها دون توقف الخدمة، وتراجع عن التحديث عند الحاجة.
---

# Deployments

نادرًا ما ستنشئ Pod بنفسك. بل تنشئ **Deployment**: يصف Pods التي تريدها وعددها، ويتأكد متحكم (controller) من وجودها. والتطبيق الذي نستخدمه في بقية الدورة هو `traefik/whoami`، وهو خادم ويب صغير جدًا يجيب عن كل طلب باسم Pod الذي عالجه، فترى دائمًا أي نسخة (replica) أنجزت العمل.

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

كل ما تحت `template` هو ملف تعريف (manifest) لـPod بلا `apiVersion` ولا `kind`: يصنع منه Deployment كل Pods التابعة له، ويحدد `replicas` عدد ما يجب إبقاؤه منها. وللصورة إصدار محدد بدقة، حتى تشغّل كل Pods الشيفرة نفسها، وتقرر أنت متى تتغير. طبّق الملف، واعرض قائمة Pods:

```console
$ kubectl get pods
NAME                 READY   STATUS    RESTARTS   AGE
web-95c5fff4-6k9wv   1/1     Running   0          36s
web-95c5fff4-6ttmk   1/1     Running   0          36s
web-95c5fff4-knl8b   1/1     Running   0          36s
```

## الطبقة الوسيطة

لا ينشئ Deployment أي Pod مباشرة. بل ينشئ **ReplicaSet**، ومهمته الوحيدة إبقاء العدد الصحيح من Pods المتطابقة قيد التشغيل. وأسماء Pods تكشف هذه السلسلة: اسم Deployment، ثم لاحقة خاصة بـReplicaSet، ثم لاحقة خاصة بـPod. ويعرض `kubectl get deployments` و`kubectl get replicasets` المستويين الأعليين.

## الإصلاح الذاتي

احذف أحد Pods، مستخدمًا اسمًا من قائمتك أنت، ثم انظر مرة أخرى:

```console
$ kubectl delete pod web-95c5fff4-6k9wv
pod "web-95c5fff4-6k9wv" deleted from default namespace
$ kubectl get pods
NAME                 READY   STATUS    RESTARTS   AGE
web-95c5fff4-6d4b6   1/1     Running   0          1s
web-95c5fff4-6ttmk   1/1     Running   0          38s
web-95c5fff4-knl8b   1/1     Running   0          38s
```

أحصى ReplicaSet اثنين من Pods حيث كان المطلوب ثلاثة، فأنشأ واحدًا. وعندما تتعطل عقدة (node)، يحدث الأمر نفسه لكل Pods التي عليها: يُعاد إنشاؤها على العقد الباقية.

## التسميات والمحدِّدات

كيف يعرف ReplicaSet أي Pods تخصه؟ ليس بالاسم، بل بـ**التسميات** (labels): أزواج من مفتاح وقيمة يمكنك أن تضيفها إلى أي كائن. يعطي القالب (template) كل Pod التسمية `app: web`، ويقول `selector` «Pods التي تحمل التسمية `app: web` تخصني». ويعرضها `kubectl get pods --show-labels`، ويعرض `kubectl get pods --selector app=web` فقط Pods التي تحمل هذه التسمية. وفي الدرس التالي يستخدم Service المحدِّد (selector) نفسه ليجد Pods التي يرسل إليها حركة المرور.

> [!WARNING]
> لا يمكن تغيير `selector` في Deployment بعد إنشائه، ويجب أن يطابق التسميات الموجودة في القالب. اختر تسميات تصف ماهية Pods، مثل `app: web`، لا شيئًا يتغير، مثل رقم الإصدار.

## تغيير عدد النسخ

غيّر `replicas: 3` إلى `replicas: 5` في الملف وطبّقه من جديد. يبدأ اثنان جديدان من Pods، ولا تُمس الثلاثة الأخرى. ويغيّر `kubectl scale deployment web --replicas=2` العدد دون الملف. لكن الملف حينها لم يعد يصف ما يعمل، وسيعيد أمر `apply` التالي العدد القديم دون أن ينبهك. اجعل الملف المصدر الوحيد للحقيقة، وغيّره هو أولًا.

## التحديث التدريجي

غيّر الصورة في `deployment.yaml` إلى الإصدار التالي، `traefik/whoami:v1.12.0`. طبّق الملف، ثم تابع التحديث:

```bash
kubectl apply --filename deployment.yaml
kubectl rollout status deployment/web
```

لا يوقف Kubernetes كل Pods ثم يبدأ Pods جديدة. بل ينشئ ReplicaSet ثانيًا من القالب الجديد وينقل بضعة Pods في كل مرة: يبدأ Pod جديدًا، وينتظر حتى يعمل، ثم يوقف Pod قديمًا. ويظل التطبيق يجيب طوال الوقت. وافتراضيًا، يمكن أن يغيب ربع Pods على الأكثر أثناء التحديث، وأن يزيد العدد بمقدار الربع على الأكثر. وبعد ذلك يبقى ReplicaSet القديم، دون أي Pod. فهو يتذكر الإصدار السابق، وهذا ما يجعل العودة إليه سريعة:

```console
$ kubectl get replicasets
NAME             DESIRED   CURRENT   READY   AGE
web-68f68cdb5f   5         5         5       16s
web-95c5fff4     0         0         0       90s
```

## عندما يفشل التحديث

اضبط الصورة على إصدار غير موجود، `traefik/whoami:v9.9.9`، وطبّق الملف:

```console
$ kubectl get pods
NAME                   READY   STATUS             RESTARTS   AGE
web-68f68cdb5f-bg96k   1/1     Running            0          48s
...
web-69df4547cd-fp5vc   0/1     ErrImagePull       0          41s
web-69df4547cd-gz2s6   0/1     ImagePullBackOff   0          41s
```

لا تستطيع Pods الجديدة أن تبدأ، فيتوقف التحديث عند هذا الحد، وتستمر أربعة Pods قديمة في الخدمة. ويخبرك `kubectl describe pod` على أحد Pods الجديدة بالسبب: الصورة `not found`. وأنظف طريقة للعودة هي أن تعيد `v1.12.0` إلى الملف وتطبّقه. أما على عجل، فيعرض `kubectl rollout history deployment/web` المراجعات (revisions)، ويعيدك أمر واحد إلى المراجعة السابقة:

```bash
kubectl rollout undo deployment/web
```

يطبع kubectl تحذيرًا: التراجع (rollback) يغيّر العنقود، لا ملفك. صحّح الملف أيضًا، وإلا أعاد أمر `apply` التالي الإصدار المعطوب.

## جرّب بنفسك

1. نفّذ `kubectl get pods --watch` في طرفية ثانية (يوقفه Ctrl+C). أعد الصورة إلى `v1.11.0`، وطبّق الملف، وراقب استبدال Pods.
2. احذف اثنين من Pods بأمر واحد، `kubectl delete pod <first> <second>`. كم يستغرق Deployment حتى يستعيد العدد المطلوب؟
3. غيّر التسمية في القالب إلى `app: website`، واترك المحدِّد كما هو، ثم طبّق الملف. ماذا تقول رسالة الخطأ؟ وما الذي كان سيفسد لو قبل Kubernetes هذا التغيير؟

عندما تنتهي، تحقق مما تتذكره في [الاختبار](../quizzes/quiz.md).

التالي: [إعطاء Pods عنوانًا ثابتًا](03-services-and-networking.md).
