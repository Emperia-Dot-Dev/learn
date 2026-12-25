---
translationOf: d47c46b765f4
title: لوحات المعلومات في Grafana
description: أضف Grafana إلى المنظومة، وأعدّ مصدر بياناته ولوحة معلومات للإشارات الذهبية الأربع من الملفات.
---

# لوحات المعلومات في Grafana

صفحة الاستعلام في Prometheus جيدة للاستكشاف. أما الرسوم البيانية التي ينظر إليها الفريق كل يوم، فاستخدم لها **Grafana**. فهو يرسم نتائج PromQL في عناصر عرض (panels)، ويرتّبها على لوحات معلومات (dashboards)، ويستطيع أن يعرض بيانات من مصادر كثيرة أخرى بجانب Prometheus. يمكنك أن تُعدّ Grafana بالنقر في إعداداته واحدًا تلو الآخر. لكن هذا الدرس يفعل ذلك بالملفات، وهذا ما يُسمى **الإعداد من الملفات** (provisioning): تبقى الإعدادات في Git بجانب `compose.yaml`، ويبدأ أي Grafana جديد جاهزًا للاستخدام.

## إضافة Grafana

أضف الخدمة إلى `compose.yaml`، وأضف `grafana-data:` تحت `volumes:` في نهاية الملف، أسفل `prometheus-data:`:

```yaml title="compose.yaml"
  grafana:
    image: grafana/grafana:13.4.1
    ports:
      - "127.0.0.1:3000:3000"
    volumes:
      - ./grafana/datasources:/etc/grafana/provisioning/datasources:ro
      - ./grafana/dashboards:/etc/grafana/provisioning/dashboards:ro
      - grafana-data:/var/lib/grafana
```

يقرأ Grafana الملفات الموجودة في مجلدات `provisioning` عندما يبدأ، ويراقب ملفات لوحات المعلومات بحثًا عن تغييرات أثناء عمله. وتحتفظ وحدة التخزين `grafana-data` بقاعدة بيانات Grafana الخاصة، بما فيها المستخدمون والإعدادات.

## مصدر البيانات

```yaml title="grafana/datasources/prometheus.yml"
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    uid: prometheus
    url: http://prometheus:9090
    access: proxy
    isDefault: true
```

يعني `access: proxy` أن خادم Grafana هو الذي يرسل الاستعلامات، لا متصفحك. ولهذا يستخدم العنوان اسم الخدمة: إذ يعمل Grafana في حاويته الخاصة، وفيها يشير `localhost:9090` إلى Grafana نفسه. ويسمح `uid` الثابت للوحات المعلومات بالإشارة إلى مصدر البيانات (data source) هذا.

## لوحة معلومات

يحمّل Grafana لوحات المعلومات من مجلد يصفه ملف مزوّد (provider) صغير. ويوضع كلاهما في `grafana/dashboards`:

```yaml title="grafana/dashboards/dashboards.yml"
apiVersion: 1

providers:
  - name: files
    folder: Demo
    type: file
    options:
      path: /etc/grafana/provisioning/dashboards
```

لوحة المعلومات ملف JSON. وفي هذه اللوحة عنصر عرض لكل إشارة من الإشارات الذهبية الأربع التي رأيتها في الدرس الأول، باستخدام الاستعلامات من درس PromQL:

```json title="grafana/dashboards/demo-app.json"
{
  "uid": "demo-app",
  "title": "Demo app",
  "schemaVersion": 42,
  "time": { "from": "now-30m", "to": "now" },
  "refresh": "30s",
  "panels": [
    {
      "title": "Traffic: requests per second", "type": "timeseries",
      "gridPos": { "x": 0, "y": 0, "w": 12, "h": 8 },
      "datasource": { "type": "prometheus", "uid": "prometheus" },
      "targets": [{ "expr": "sum by (code) (rate(http_requests_total[5m]))", "legendFormat": "{{code}}" }]
    },
    {
      "title": "Errors: share of failed requests", "type": "timeseries",
      "gridPos": { "x": 12, "y": 0, "w": 12, "h": 8 },
      "datasource": { "type": "prometheus", "uid": "prometheus" },
      "fieldConfig": { "defaults": { "unit": "percentunit" } },
      "targets": [{ "expr": "sum(rate(http_requests_total{code=~\"5..\"}[5m])) / sum(rate(http_requests_total[5m]))", "legendFormat": "errors" }]
    },
    {
      "title": "Latency: 95th percentile", "type": "timeseries",
      "gridPos": { "x": 0, "y": 8, "w": 12, "h": 8 },
      "datasource": { "type": "prometheus", "uid": "prometheus" },
      "fieldConfig": { "defaults": { "unit": "s" } },
      "targets": [{ "expr": "histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))", "legendFormat": "p95" }]
    },
    {
      "title": "Saturation: CPU in use", "type": "timeseries",
      "gridPos": { "x": 12, "y": 8, "w": 12, "h": 8 },
      "datasource": { "type": "prometheus", "uid": "prometheus" },
      "fieldConfig": { "defaults": { "unit": "percentunit", "max": 1 } },
      "targets": [{ "expr": "1 - avg(rate(node_cpu_seconds_total{mode=\"idle\"}[5m]))", "legendFormat": "CPU" }]
    }
  ]
}
```

لكل عنصر عرض نوع، ومكان على شبكة عرضها 24 عمودًا، ومصدر البيانات واستعلامات PromQL الخاصة به. ويخبر `unit` برنامج Grafana بطريقة عرض الأرقام، فتظهر 0.1 على شكل 10%، و0.47 على شكل 470 ms. ويسمّي `{{code}}` كل خط باسم قيمة التسمية `code`. وتُكتب علامات التنصيص داخل الاستعلام على شكل `\"`، لأن الاستعلام قيمة نصية في JSON.

## فتح اللوحة

```bash
docker compose up --detach
```

افتح <http://localhost:3000> وسجّل الدخول باسم `admin` وكلمة المرور `admin`. سيطلب منك Grafana اختيار كلمة مرور جديدة: افعل ذلك، حتى على جهازك. في **Dashboards**، يحتوي المجلد **Demo** على لوحة المعلومات **Demo app**، وتعرض **Connections > Data sources** مصدر البيانات Prometheus.

> [!WARNING]
> لا تجعل أبدًا Grafana متاحًا للآخرين وهو ما زال يستخدم كلمة المرور الافتراضية. على الخادم، اضبط كلمة المرور الأولى بالمتغير `GF_SECURITY_ADMIN_PASSWORD__FILE` وملف ليس في Git، كما فعلت مع عنوان Slack.

إذا كانت لوحة المعلومات معدّة من ملف، فلن يسمح لك Grafana بأن تحفظ تغييراتها فوق ذلك الملف. عدّل اللوحة في المتصفح إن شئت، ثم استخدم **Export** في أعلى اللوحة لنسخ JSON الخاص بها إلى `demo-app.json`. فالملف الموجود في Git يبقى هو المرجع.

## جرّب بنفسك

1. أوقف حلقة الطلبات وراقب عنصر العرض الخاص بحجم حركة المرور. كم يستغرق ليصل إلى الصفر، ولماذا لا ينخفض فورًا؟
2. أضف عنصر عرض خامسًا يعرض الذاكرة المتاحة في جهازك، `node_memory_MemAvailable_bytes`، بالوحدة `bytes`. يلتقط Grafana الملف المعدّل خلال دقيقة.
3. نفّذ `docker compose down --volumes` ثم `docker compose up --detach`. ما الذي بقي في Grafana، وما الذي اختفى؟

لقد أنهيت الدروس. تحقق مما تتذكره في [الاختبار النهائي](../quizzes/final-quiz.md)، ثم ابحث عن طرق للتعمق أكثر في [لمزيد من القراءة](../resources.md).
