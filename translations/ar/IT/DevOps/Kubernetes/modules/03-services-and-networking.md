---
translationOf: 10b9fe7d5db5
title: Services والشبكات
description: أعطِ مجموعة من Pods اسمًا واحدًا ثابتًا، وابحث عنها عبر DNS، وصِل إليها من جهازك.
---

# Services والشبكات

يحصل كل Pod على عنوان IP خاص به، ويعرضه `kubectl get pods --output wide`. لكن Pods تُستبدل طوال الوقت، وكل بديل يحصل على عنوان جديد. ولا أحد يريد أن يُبقي قائمة عناوين محدّثة باستمرار: أنت تحتاج إلى عنوان واحد لا يتغير.

## كائن Service

يعطي **Service** مجموعة من Pods اسمًا واحدًا ثابتًا وعنوان IP واحدًا، ويوزّع الاتصالات عليها. ويجد Pods التابعة له بمحدِّد التسميات (label selector)، تمامًا كما يفعل ReplicaSet:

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

`port` هو المنفذ الذي يستمع عليه Service، و`targetPort` هو منفذ الحاويات التي يحوّل إليها الاتصالات. وكثيرًا ما يكونان متساويين، لكن ذلك ليس ضروريًا. طبّق الملف، واعرض قائمة Services:

```console
$ kubectl get services
NAME         TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)   AGE
kubernetes   ClusterIP   10.96.0.1      <none>        443/TCP   7m37s
web          ClusterIP   10.96.237.27   <none>        80/TCP    0s
```

`ClusterIP` هو النوع الافتراضي: عنوان لا يعمل إلا داخل العنقود (cluster). أما Service المسمى `kubernetes` فهو خادم API نفسه. وخلف Service يحتفظ Kubernetes بقائمة Pods المطابقة الجاهزة لاستقبال حركة المرور، ويحدّثها كلما ظهر Pod أو اختفى. ويعرض `kubectl get endpointslices --selector kubernetes.io/service-name=web` هذه القائمة.

## الوصول إلى Service باسمه

داخل العنقود، لكل Service اسم في DNS. ولتجربة ذلك، شغّل Pod مؤقتًا فيه صدفة (shell):

```bash
kubectl run client --rm --stdin --tty --image=busybox:1.37 --restart=Never -- sh
```

ينشئ `kubectl run` Pod واحدًا، كما ينشئ `docker run` حاوية. يحذفه `--rm` عند خروجك، ويربطه `--stdin --tty` بطرفيتك، ويمنع `--restart=Never` Kubernetes من إعادة تشغيله. ينبهك kubectl أولًا إلى أن الجلسة تُسجَّل في سجلات الحاوية، وهذا متوقع. ثم اسأل Service عدة مرات:

```console
/ # wget -qO- http://web | head -1
Hostname: web-68f68cdb5f-mszp9
/ # wget -qO- http://web | head -1
Hostname: web-68f68cdb5f-lmwpc
```

يقود الاسم `web` إلى Service، ويمكن أن يصل كل اتصال جديد إلى Pod مختلف. احذف `| head -1` لترى الرد كاملًا. واكتب `exit` عندما تنتهي، فيُحذف Pod. يعمل الاسم القصير من Pods الموجودة في Namespace نفسه. أما الاسم الكامل فهو `web.default.svc.cluster.local`: اسم Service، ثم Namespace الخاص به، ثم نهاية ثابتة. إنها فكرة أسماء الخدمات في Docker Compose نفسها، مع إضافة موازنة الحمل (load balancing) بين النسخ.

## الوصول إلى العنقود من جهازك

عنوان العنقود الداخلي (cluster IP) لا يعمل خارج العنقود. وهناك عدة طرق للوصول إلى Service من متصفحك أو من `curl` على جهازك. يربط **تحويل المنافذ** (port forwarding) منفذًا على جهازك بـService، ما دام الأمر يعمل:

```console
$ kubectl port-forward service/web 8080:80
Forwarding from 127.0.0.1:8080 -> 80
Forwarding from [::1]:8080 -> 80
```

افتح <http://localhost:8080>، أو نفّذ `curl http://localhost:8080` في طرفية ثانية. وكما في الخيار `--publish` في Docker، يأتي منفذك أولًا. اضغط Ctrl+C للإيقاف. يختار تحويل المنافذ Pod واحدًا ويرسل إليه كل شيء، لذلك لا يتغير اسم المضيف في الرد. إنه أداة لتصحيح الأخطاء، وليس الطريقة التي يصل بها المستخدمون إلى التطبيق.

أما Service من النوع **NodePort** فيفتح المنفذ نفسه على كل عقدة (node)، في المجال من 30000 إلى 32767، ويحوّله إلى Pods:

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

بعد تنفيذ `apply`، يعرض `kubectl get service web` المنفذ هكذا: `80:30080/TCP`. في عنقود حقيقي، ستستخدم الآن عنوان أي عقدة. أما مع kind فالعقدة حاوية Docker لم تُنشر منافذها على جهازك، فاسأل من داخلها: `docker exec kind-control-plane curl -s http://localhost:30080`.

ولفتح منافذ العقد في متصفحك، يجب أن ينشرها kind عند إنشاء العنقود، باستخدام [ربط المنافذ الإضافية](https://kind.sigs.k8s.io/docs/user/configuration/#extra-port-mappings). ولدى مزوّدي الخدمات السحابية، يحصل Service من النوع **LoadBalancer** على موازن حمل (load balancer) حقيقي بعنوان عام، يوضع أمام العقد. أما kind فلا سحابة لديه ليطلب منها ذلك، لذلك تبقى قيمة `EXTERNAL-IP` على `<pending>`.

## نظرة سريعة على Ingress

يكون للموقع عادةً مدخل عام واحد يرسل كل طلب إلى Service المناسب، حسب اسم المضيف أو المسار. وفي Kubernetes تُسمى هذه القواعد **Ingress**:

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

ليس Ingress إلا قائمة من القواعد. أما **متحكم Ingress** (Ingress controller)، وهو خادم ويب يعمل داخل العنقود، فيقرأ هذه القواعد ويتولى التوجيه. لا يثبّت kind أي متحكم، لذلك لا أثر لهذا الملف هناك. أما العناقيد السحابية، وبعض العناقيد المحلية مثل k3s، فتأتي ومعها متحكم.

> [!NOTE]
> واجهة Ingress البرمجية مجمّدة. ما زالت تعمل، لكن الميزات الجديدة تذهب إلى خليفتها، [Gateway API](https://gateway-api.sigs.k8s.io/). وستصادف الاثنتين في العناقيد الحقيقية.

## جرّب بنفسك

1. اضبط `replicas: 1` في `deployment.yaml`، وطبّق الملف، ثم اسأل Service عدة مرات من Pod العميل. ما الذي يتغير؟ أعد القيمة إلى 5 بعد ذلك.
2. غيّر `targetPort` إلى `8080` في `service.yaml` وطبّق الملف. ماذا يقول `wget` الآن، ولماذا؟ أعد القيمة كما كانت.
3. طبّق `ingress.yaml` ونفّذ `kubectl get ingress`. لماذا العمود `ADDRESS` فارغ؟

التالي: [ضبط التطبيق دون إعادة بنائه](04-configuration-and-secrets.md).
