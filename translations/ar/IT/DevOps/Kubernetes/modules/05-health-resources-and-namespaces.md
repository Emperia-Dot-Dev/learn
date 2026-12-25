---
translationOf: f0f163ea058c
title: السلامة والموارد وNamespaces
description: اجعل العنقود يلاحظ الحاوية المعطلة، وأعطِ كل حاوية نصيبها من الجهاز، وافصل بين التطبيقات.
---

# السلامة والموارد وNamespaces

حتى الآن، لم يعرف Kubernetes عن كل حاوية إلا أمرًا واحدًا: هل عمليتها تعمل أم لا. لكن العملية قد تعمل وتبقى بلا فائدة، عالقة في حلقة لا تنتهي أو ما زالت تحمّل بياناتها. وهذا الدرس يخبر العنقود (cluster) بالمزيد: كيف يفحص سلامة الحاوية، وكم تحتاج من موارد الجهاز.

## الفحوص

**الفحص** (probe) اختبار ينفّذه kubelet على الحاوية مرة بعد مرة. وأهم نوعين منه:

| الفحص | سؤاله | عندما يفشل |
| --- | --- | --- |
| فحص الجاهزية (readiness probe) | هل تستطيع هذه الحاوية استقبال حركة المرور الآن؟ | يُخرَج Pod من Services التي ينتمي إليها حتى ينجح الفحص من جديد |
| فحص الحياة (liveness probe) | هل ما زالت هذه الحاوية تعمل أصلًا؟ | يُعاد تشغيل الحاوية |

يجيب `whoami` على `/health` برمز الحالة 200 ما دام سليمًا. أضف الفحصين إلى الحاوية في `deployment.yaml`، تحت `env`:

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

واضبط أيضًا `replicas: 3` لتبقى المخرجات قصيرة، ثم طبّق الملف. افتراضيًا يُعد الفحص فاشلًا بعد ثلاث محاولات فاشلة متتالية، لذلك يستجيب فحص الجاهزية هذا في نحو 15 ثانية، وفحص الحياة في نحو 30 ثانية.

ولترى الفحصين وهما يعملان، عطّل Pod عمدًا: طلب POST إلى `/health` يحدد رمز الحالة الذي يجيب به `whoami`. حوّل منفذًا إلى أحد Pods، مستخدمًا اسمًا من مخرجات `kubectl get pods`، مثل `kubectl port-forward pod/web-6d476c6cc8-sgrl9 8080:80`. وفي طرفية ثانية، عطّل ذلك Pod، ثم راقب ما يحدث:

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

يفشل فحص الجاهزية أولًا: تنخفض قيمة `READY` إلى `0/1`، ويتوقف Service عن إرسال الطلبات إلى هذا Pod. ثم يفشل فحص الحياة، فيعيد kubelet تشغيل الحاوية. وتجيب الحاوية الجديدة بالرمز 200 من جديد، فيصبح Pod جاهزًا. وتروي الأحداث في مخرجات `kubectl describe pod` القصة نفسها: `Readiness probe failed`، ثم `Liveness probe failed`، ثم `Container web failed liveness probe, will be restarted`.

> [!WARNING]
> يجب ألا يفحص فحص الحياة إلا الحاوية نفسها. فإذا فحص قاعدة البيانات أيضًا، فإن تعطل قاعدة البيانات يجعل Kubernetes يعيد تشغيل كل نسخ تطبيقك، وهذا لا يصلح شيئًا. وللتطبيقات التي يطول بدؤها، أضف `startupProbe`، حتى لا يتدخل فحص الحياة قبل أن تصبح جاهزة.

## الكمية المحجوزة والحد الأقصى

يمكن للحاوية أن تحدد كم تحتاج، وكم يُسمح لها أن تستخدم على الأكثر. أضف هذا تحت الفحوص:

```yaml title="deployment.yaml"
          resources:
            requests:
              cpu: 50m
              memory: 32Mi
            limits:
              memory: 64Mi
```

- **الكمية المحجوزة** (request) تُحجز للحاوية. لا يضع المجدول (scheduler) أي Pod إلا على عقدة (node) بقيت فيها سعة كافية، ويبقى Pod الذي لا تتسع كمياته المحجوزة على أي عقدة في الحالة `Pending`. وتعني `50m` خمسين ميلي نواة (millicores)، أي جزءًا من عشرين من نواة المعالج، وتعني `Mi` ميبيبايت (mebibytes).
- **الحد الأقصى** (limit) سقف لا يُتجاوز. فالحاوية التي تريد من المعالج أكثر من حدها الأقصى تُبطَّأ. أما الحاوية التي تستخدم من الذاكرة أكثر من حدها الأقصى فتُقتل، وتظهر حالتها `OOMKilled`.

لا يوجد هنا حد أقصى للمعالج، لذلك يمكن للحاوية أن تستخدم ما يفيض من المعالج إذا توفر على العقدة. لكن دون كميات محجوزة، لا يستطيع المجدول أن يعرف كم مساحة يحتاجها Pod، وقد تستأثر حاوية واحدة نهمة بالموارد على حساب جيرانها. فاضبط الكميات المحجوزة لكل ما تنشره.

## كائنات Namespace

**Namespace** مجموعة من الكائنات لها اسم داخل العنقود. ويحصل كل فريق وكل بيئة على Namespace خاص به، حتى لا تتعارض الأسماء، ويمكن ضبط الصلاحيات والحصص (quotas) لكل منها. كل ما أنشأته حتى الآن ذهب إلى `default`، أما `kube-system` فيضم أجزاء العنقود نفسه. وعلى kind يعمل هناك مستوى التحكم الذي رأيته في الدرس الأول، على شكل Pods:

```console
$ kubectl get pods --namespace kube-system
NAME                                         READY   STATUS    RESTARTS   AGE
coredns-559f6c778d-dpznh                     1/1     Running   0          22m
etcd-kind-control-plane                      1/1     Running   0          22m
kube-apiserver-kind-control-plane            1/1     Running   0          22m
...
```

أنشئ Namespace وفيه تطبيق ثانٍ. ينشئ `kubectl create deployment` و`kubectl expose` كائن Deployment وكائن Service دون كتابة أي ملف:

```bash
kubectl create namespace staging
kubectl create deployment hello --image=traefik/whoami:v1.12.0 --namespace staging
kubectl expose deployment hello --port 80 --namespace staging
```

لا يعرض `kubectl get pods` Pod الجديد حتى تضيف `--namespace staging`. وفي صدفة العميل، التي تعمل في `default`، يفشل الاسم القصير وينجح الاسم المقترن بـNamespace:

```console
/ # wget -qO- http://hello | head -1
wget: bad address 'hello'
/ # wget -qO- http://hello.staging | head -1
Hostname: hello-5b8c6ff5-b96v6
```

يجعل `kubectl config set-context --current --namespace=staging` قيمة `staging` هي الافتراضية لأوامرك، حتى تعيدها إلى `default`. ويحذف `kubectl delete namespace staging` هذا Namespace وكل ما فيه: طريقة سريعة للتنظيف، وأمر خطير على عنقود مشترك.

> [!NOTE]
> تفصل Namespaces بين الأسماء، لا بين الشبكات. فافتراضيًا يظل أي Pod قادرًا على الاتصال بأي Pod آخر. وتعتمد سياسات الشبكة (network policies) وصلاحيات RBAC على Namespaces لتقييد ذلك.

## جرّب بنفسك

1. اضبط الكمية المحجوزة من المعالج على `"100"`، أي مئة نواة، وطبّق الملف. ما حالة Pod الجديد، وماذا تقول أحداثه، ولماذا تستمر Pods القديمة في العمل؟ أعد القيمة كما كانت بعد ذلك.
2. غيّر منفذ فحص الحياة إلى `8080`، حيث لا يستمع أي شيء، وطبّق الملف. راقب العمود `RESTARTS` مدة دقيقتين. لماذا تُعد Pods جاهزة رغم ذلك؟
3. أنشئ Namespace خاصًا بك، وطبّق `deployment.yaml` فيه باستخدام `--namespace`. لماذا لا تبدأ هذه Pods؟

عندما تنتهي، احذف العنقود بالأمر `kind delete cluster`، وتحقق مما تعلمته في [الاختبار النهائي](../quizzes/final-quiz.md).

التالي: [لمزيد من القراءة](../resources.md).
