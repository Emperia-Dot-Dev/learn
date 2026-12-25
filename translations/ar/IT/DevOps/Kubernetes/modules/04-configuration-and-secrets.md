---
translationOf: 3907929a3eaf
title: الإعدادات وSecrets
description: مرّر الإعدادات وكلمات المرور إلى الحاويات كمتغيرات بيئة أو كملفات، دون إعادة بناء الصورة.
---

# الإعدادات وSecrets

يجب أن تعمل الصورة نفسها في بيئة التطوير، وبيئة الاختبار، وبيئة الإنتاج (production). وما يتغير بينها هو الإعدادات: اسم، أو عنوان، أو كلمة مرور. في Docker كنت تمررها بالخيار `--env`. أما في Kubernetes فتحفظها في العنقود (cluster) على شكل **ConfigMaps** و**Secrets**، وتشير إليها Pods.

## كائن ConfigMap

ConfigMap مجموعة من المفاتيح والقيم. ويمكن أن تكون القيمة كلمة قصيرة أو ملفًا كاملًا:

```yaml title="configmap.yaml"
apiVersion: v1
kind: ConfigMap
metadata:
  name: web-config
data:
  name: blue
  settings.json: |
    {"theme": "dark", "pageSize": 20}
```

تبدأ العلامة `|` كتلة نصية تحتفظ بفواصل الأسطر، وهكذا تكتب ملفًا داخل YAML. طبّق الملف، ثم اقرأه من جديد بالأمر `kubectl describe configmap web-config`.

## كمتغيرات بيئة

يقرأ `whoami` متغيرًا اسمه `WHOAMI_NAME` ويضمّنه في رده. أضف قسم `env` إلى الحاوية في `deployment.yaml`، تحت `ports`:

```yaml title="deployment.yaml"
          env:
            - name: WHOAMI_NAME
              valueFrom:
                configMapKeyRef:
                  name: web-config
                  key: name
```

طبّق الملف. لقد تغيّر القالب، فيطرح Deployment تحديثًا (rollout) بـPods جديدة. ثم اسأل من صدفة العميل، كما في الدرس السابق:

```console
/ # wget -qO- http://web | head -2
Name: blue
Hostname: web-ff87bcc6b-r5lgl
```

غيّر الآن `blue` إلى `green` في `configmap.yaml`، وطبّق الملف، واسأل مرة أخرى. ما زال الرد يقول `blue`. فالعملية تتلقى متغيرات البيئة عند بدئها، وهذه الحاويات بدأت قبل التغيير. يستبدل `kubectl rollout restart deployment/web` كل Pods، بضعة منها في كل مرة كما في أي تحديث تدريجي (rolling update)، وعندها يقول الرد `green`. فتغيير ConfigMap لا يصل أبدًا إلى متغيرات البيئة من تلقاء نفسه.

## كملفات

التطبيقات التي تقرأ ملف إعدادات يمكنها أن تحصل عليه من ConfigMap أيضًا. اربط ConfigMap كوحدة تخزين (volume)، فيصبح كل مفتاح ملفًا. وهذا Pod صغير يطبع ما يجده:

```yaml title="config-check.yaml"
apiVersion: v1
kind: Pod
metadata:
  name: config-check
spec:
  restartPolicy: Never
  containers:
    - name: check
      image: busybox:1.37
      command: ["sh", "-c", "ls /etc/web && cat /etc/web/settings.json"]
      volumeMounts:
        - name: config
          mountPath: /etc/web
          readOnly: true
  volumes:
    - name: config
      configMap:
        name: web-config
```

طبّق الملف، وانتظر بضع ثوانٍ، ثم اقرأ ما طبعه:

```console
$ kubectl logs config-check
name
settings.json
{"theme": "dark", "pageSize": 20}
```

يحدد `volumes` مصدر البيانات، ويحدد `volumeMounts` مكان ظهورها في الحاوية. وعلى عكس متغيرات البيئة، تُحدَّث الملفات المربوطة عندما يتغير ConfigMap، بعد تأخير يقارب دقيقة. لكن التطبيق يجب أن يقرأ الملف من جديد ليلاحظ التغيير.

## كائنات Secret

يعمل **Secret** مثل ConfigMap، لكنه مخصص لكلمات المرور ورموز الوصول (tokens) والمفاتيح. أنشئ واحدًا من سطر الأوامر، ثم انظر إلى ما حُفظ:

```console
$ kubectl create secret generic web-secret --from-literal=token=example-token
secret/web-secret created
$ kubectl get secret web-secret --output yaml
apiVersion: v1
data:
  token: ZXhhbXBsZS10b2tlbg==
...
$ kubectl get secret web-secret --output jsonpath='{.data.token}' | base64 --decode
example-token
```

> [!CAUTION]
> Base64 ترميز وليس تشفيرًا: كل من يستطيع قراءة Secret يستطيع قراءة القيمة. بل إن Secrets لا تُشفَّر افتراضيًا حتى داخل قاعدة بيانات العنقود. لا تودِع أبدًا ملف تعريف Secret في Git، وامنح صلاحية قراءة Secrets لأقل عدد ممكن من الأشخاص والبرامج. فكل من يستطيع إنشاء Pods في Namespace يستطيع قراءة Secrets الخاصة به من خلالها.

ما تضيفه Secrets هو الفصل: فهي تُحفظ بمعزل عن الإعدادات العادية، ولا يطبع `kubectl describe` قيمها، ويمكن التحكم في الوصول إليها على حدة. وتشير الحاوية إلى Secret كما تشير إلى ConfigMap. أضف هذا تحت `WHOAMI_NAME`، في قائمة `env` نفسها:

```yaml title="deployment.yaml"
            - name: API_TOKEN
              valueFrom:
                secretKeyRef:
                  name: web-secret
                  key: token
```

يعرض `kubectl describe pod` بعد ذلك `API_TOKEN: <set to the key 'token' in secret 'web-secret'>`، ولا يعرض القيمة أبدًا. وربط Secret كملفات أكثر أمانًا، بكتابة `secret: {secretName: web-secret}` مكان الجزء `configMap` في وحدة التخزين. فمتغيرات البيئة ينتهي بها المطاف في تقارير الأعطال، وفي سجلات البرامج التي تطبع بيئتها. أما ملفات Secret فتُحفظ في الذاكرة، ولا تُكتب أبدًا على قرص العقدة.

## جرّب بنفسك

1. مع قيمة حقيقية، يترك `--from-literal` القيمة في سجل أوامر الصدفة. اكتب رمز الوصول في ملف بالأمر `printf 'example-token' > token.txt`، ثم نفّذ `kubectl create secret generic web-secret-2 --from-file=token=token.txt`. قارن بين كائني Secret. لماذا يجعلهما `echo` مختلفين لو استخدمته بدل `printf`؟
2. غيّر `config-check.yaml` ليربط `web-secret` بدل ConfigMap، واطبع `/etc/web/token`. احذف Pod القديم `config-check` قبل أن تطبّق الملف.
3. احذف ConfigMap ونفّذ `kubectl rollout restart deployment/web`. ما الحالة التي تظهر على Pods الجديدة، ولماذا تستمر القديمة في العمل؟ طبّق `configmap.yaml` من جديد لتعيد كل شيء كما كان.

التالي: [فحوص السلامة والموارد وNamespaces](05-health-resources-and-namespaces.md).
