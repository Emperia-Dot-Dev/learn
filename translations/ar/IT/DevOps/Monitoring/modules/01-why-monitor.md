---
translationOf: af0ccb572904
title: لماذا المراقبة
description: المقاييس والسجلات والتتبعات، وكيف يجمع Prometheus الأرقام، وأول نسخة من Prometheus تراقب نفسها وتراقب جهازك.
---

# لماذا المراقبة

قد يعمل البرنامج وهو معطّل مع ذلك. فقد يجيب عن كل طلب بخطأ، أو يستغرق عشر ثوانٍ لكل صفحة، أو لا يفصله عن امتلاء القرص إلا ساعة. والمراقبة (monitoring) تعني قياس هذه الأمور طوال الوقت، حتى يخبرك رسم بياني أو تنبيه قبل أن يخبرك مستخدموك.

## المقاييس والسجلات والتتبعات

ثلاثة أنواع من البيانات تصف نظامًا يعمل، وكل نوع يجيب عن سؤال مختلف:

| | المقاييس (metrics) | السجلات (logs) | التتبعات (traces) |
| --- | --- | --- | --- |
| ما هي | أرقام تُقاس مرة بعد مرة | سطر نصي لكل حدث | مسار طلب واحد عبر عدة خدمات |
| تجيب عن | كم؟ ما السرعة؟ ما مدى الامتلاء؟ | ماذا حدث هنا بالضبط؟ | أين أمضى هذا الطلب وقته؟ |
| مثال | 37 طلبًا في الثانية، فشل منها 2% | `payment 4812 declined: card expired` | 80 ميلي ثانية في API، و900 ميلي ثانية في قاعدة البيانات |

يشغل عدّاد (counter) الطلبات المساحة نفسها، سواء أجاب تطبيقك عن عشرة طلبات في اليوم أم عن عشرة آلاف في الثانية. ولهذا تكون المقاييس رخيصة بما يكفي لحفظها شهورًا، وسريعة بما يكفي لرسمها وبناء التنبيهات عليها. أما السجلات والتتبعات فتقرؤها بعد أن يدلّك مقياس على المكان الذي تبحث فيه. ولا يتعامل Prometheus إلا مع المقاييس. وأول مجموعة جيدة من المقاييس هي ما يسميه كتاب Site Reliability Engineering الصادر عن Google **الإشارات الذهبية الأربع** (four golden signals): **زمن الاستجابة** (latency)، أي المدة التي تستغرقها الطلبات، و**حجم حركة المرور** (traffic)، أي عدد الطلبات التي تصل، و**الأخطاء** (errors)، أي عدد الطلبات التي تفشل، و**التشبع** (saturation)، أي مدى امتلاء المعالج أو الذاكرة أو القرص. ويبني الدرس الأخير لوحة معلومات (dashboard) فيها عنصر عرض (panel) لكل إشارة منها.

## Prometheus يسحب البيانات

تنتظر أدوات مراقبة كثيرة أن ترسل إليها البرامج بياناتها. أما Prometheus فيفعل العكس. يعرض كل برنامج أرقامه الحالية على صفحة HTTP، تكون عادةً `/metrics`، ويجلب Prometheus هذه الصفحة كل بضع ثوانٍ. يُسمى هذا **الجمع** (scraping)، وكل برنامج يجمع منه Prometheus البيانات هو **هدف** (target).

وللسحب نتيجتان مفيدتان. الأولى أن Prometheus يلاحظ توقف الهدف، لأن الجمع يفشل: فهو يسجل نتيجة كل عملية جمع في مقياس اسمه `up`، قيمته 1 عند النجاح و0 عند الفشل. والثانية أنك ترى بالضبط ما يراه Prometheus، إذا فتحت الصفحة نفسها بنفسك. ولا تحتاج إلى طريقة أخرى إلا المهام التي تنتهي في ثوانٍ، مثل سكربت نسخ احتياطي يعمل كل ليلة: فهي ترسل بياناتها إلى خادم صغير اسمه Pushgateway، ويجمع Prometheus البيانات منه بدوره.

## تشغيل Prometheus

أنشئ مجلدًا اسمه `monitoring` لهذه الدورة، وضع فيه ملفين:

```yaml title="compose.yaml"
services:
  prometheus:
    image: prom/prometheus:v3.17.0
    ports:
      - "127.0.0.1:9090:9090"
    volumes:
      - ./prometheus:/etc/prometheus:ro
      - prometheus-data:/prometheus

volumes:
  prometheus-data:
```

```yaml title="prometheus/prometheus.yml"
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ["localhost:9090"]
```

**المهمة** (job) مجموعة من الأهداف التي تؤدي العمل نفسه. والمهمة الأولى هي Prometheus نفسه، إذ يعرض مقاييس عن عمله الخاص. ومن دون `scrape_interval` سيجمع البيانات مرة واحدة في الدقيقة. وليس في Prometheus صفحة لتسجيل الدخول، ولهذا ينشر `127.0.0.1:` المنفذ على جهازك وحده، لا على كل شبكة يتصل بها حاسوبك. ويُربط مجلد `prometheus` كاملًا بدلًا من الملف وحده، حتى ترى الحاوية تعديلاتك حتى لو كان محررك يحفظ الملف باستبداله.

```bash
docker compose up --detach
```

افتح <http://localhost:9090/query>، واكتب `up`، ثم اضغط **Execute**. ستظهر نتيجة واحدة، `up{instance="localhost:9090", job="prometheus"}`، قيمتها 1: أي أن آخر عملية جمع نجحت.

## قراءة صفحة المقاييس

انظر إلى الصفحة التي يجمعها Prometheus:

```bash
curl --silent http://localhost:9090/metrics | grep prometheus_http_requests_total
```

```text
# HELP prometheus_http_requests_total Counter of HTTP requests.
# TYPE prometheus_http_requests_total counter
...
prometheus_http_requests_total{code="200",handler="/metrics"} 2
...
```

كل سطر فيه اسم مقياس (metric)، ومجموعة من **التسميات** (labels) بين قوسين معقوصين، ثم القيمة الحالية. وكل تركيبة مختلفة من الاسم والتسميات هي **سلسلة زمنية** (time series) مستقلة. وفي كل عملية جمع، يضيف Prometheus عيّنة (sample) واحدة، أي طابعًا زمنيًا وقيمة، إلى كل سلسلة في الصفحة.

## إضافة مُصدِّر

معظم البرامج لا تعرض هذا التنسيق من تلقاء نفسها: لا نواة Linux، ولا MySQL، ولا nginx. **المُصدِّر** (exporter) برنامج صغير يقرأ إحصاءات برنامج آخر ويعرضها على شكل صفحة مقاييس. ويقوم **node_exporter**، من مشروع Prometheus، بهذا العمل لجهاز Linux: المعالج والذاكرة والأقراص والشبكة. أضفه إلى `compose.yaml`، تحت `services:` وبجانب `prometheus`:

```yaml title="compose.yaml"
  node-exporter:
    image: prom/node-exporter:v1.13.1
    command:
      - --path.rootfs=/host
    pid: host
    volumes:
      - /:/host:ro
```

يسمح `pid: host` وربط `/` للقراءة فقط للمُصدِّر برؤية عمليات المضيف وأنظمة ملفاته، ويخبره `--path.rootfs` بمكانها. وليس فيه قسم `ports`، لأن Prometheus وحده يحتاج إلى الوصول إليه. وعلى Docker Desktop، المضيف هو الآلة الافتراضية الصغيرة بنظام Linux التي تشغّل حاوياتك، فتصف الأرقام تلك الآلة لا جهاز Mac أو PC الخاص بك. ثم أضف مهمة ثانية في نهاية `prometheus/prometheus.yml`:

```yaml title="prometheus/prometheus.yml"
  - job_name: node
    static_configs:
      - targets: ["node-exporter:9100"]
```

العنوان هو اسم خدمة Compose ومنفذ المُصدِّر. فداخل حاوية Prometheus، يعني `localhost` برنامج Prometheus نفسه. ويقرأ Prometheus إعداداته عندما يبدأ، لذا شغّل المُصدِّر ثم أعد تشغيل Prometheus. بياناته محفوظة في وحدة التخزين (volume)، فلن يضيع منها شيء:

```bash
docker compose up --detach
docker compose restart prometheus
```

افتح <http://localhost:9090/targets>، أي صفحة **Target health** في قائمة **Status**. يجب أن تظهر المهمتان بالحالة **UP**. استعلم عن `up` مرة أخرى: هناك الآن سلسلتان، تميّز بينهما التسميتان `job` و`instance` اللتان يضيفهما Prometheus إلى كل ما يجمعه.

## جرّب بنفسك

1. استعلم عن `node_memory_MemAvailable_bytes`. كم غيغابايت من الذاكرة متاح على جهازك؟
2. غيّر هدف المهمة node إلى `localhost:9100` وأعد تشغيل Prometheus. ماذا تقول صفحة Target health، ولماذا؟ ثم أعد الهدف كما كان.
3. نفّذ `docker compose stop node-exporter`، وانتظر نصف دقيقة، ثم استعلم عن `up`. ما الذي تغيّر؟ شغّل المُصدِّر من جديد بالأمر `docker compose start node-exporter`.

التالي: [تجهيز تطبيقك الخاص بالقياسات](02-instrumenting-an-application.md).
