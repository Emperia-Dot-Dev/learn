---
translationOf: 794d9988a325
title: التنبيهات
description: اكتب قواعد التنبيه، وافهم أهمية `for`، ودع Alertmanager يقرر من يُبلَّغ بالتنبيه.
---

# التنبيهات

لا تفيد لوحة المعلومات (dashboard) إلا ما دام أحد ينظر إليها. أما التنبيه فيأتي إليك. يقسم Prometheus العمل إلى قسمين: فهو يقيّم **قواعد التنبيه** (alerting rules)، وهي استعلامات PromQL لا تعيد شيئًا ما دام كل شيء على ما يرام، ثم يرسل ما تجده إلى **Alertmanager**. ويضع Alertmanager التنبيهات في مجموعات، ويحجب ما كتمته منها، ويرسل الإشعارات.

## قواعد التنبيه

```yaml title="prometheus/alerts.yml"
groups:
  - name: demo
    rules:
      - alert: TargetDown
        expr: up == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "{{ $labels.job }} on {{ $labels.instance }} cannot be scraped"

      - alert: HighErrorRate
        expr: sum(rate(http_requests_total{code=~"5.."}[5m])) / sum(rate(http_requests_total[5m])) > 0.05
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "{{ $value | humanizePercentage }} of requests fail"
```

- `expr` استعلام PromQL، وكل سلسلة يعيدها تصبح تنبيهًا. والمقارنات تصفّي النتائج: لا يعيد `up == 0` إلا الأهداف المتوقفة، فلا يعيد شيئًا في يوم جيد.
- تُضاف التسميات `labels` إلى التنبيه. و`severity` مجرد عُرف، لكن Alertmanager يستطيع أن يستخدمها ليقرر إلى أين يذهب التنبيه.
- `annotations` نصوص للأشخاص الذين يتلقون التنبيه. تُملأ `{{ $labels.job }}` و`{{ $value }}` لكل تنبيه، وتحوّل `humanizePercentage` القيمة 0.1 إلى 10%.

تحدد `for` متى يبدأ التنبيه. ما دام تعبيره لا يعيد شيئًا، يكون التنبيه **غير نشط** (inactive). وعندما يبدأ التعبير بإعادة سلسلة، يصبح التنبيه **قيد الانتظار** (pending)، ولا يصبح **مُطلَقًا** (firing) إلا إذا ظل صحيحًا في كل تقييم طوال مدة `for`. ومن دون `for`، قد تكفي عملية جمع واحدة فاشلة أثناء إعادة تشغيل لإيقاظ أحدهم في الثالثة صباحًا. اختر أقصر مدة تتجاهل التقلبات العابرة التي لا تهمك: فكلما طالت المدة، تأخر علمك بالمشكلات الحقيقية.

## تحميل القواعد

استبدل قسم `global` في أعلى `prometheus/prometheus.yml` بهذه الأسطر، وأبقِ `scrape_configs` تحتها:

```yaml title="prometheus/prometheus.yml"
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - alerts.yml

alerting:
  alertmanagers:
    - static_configs:
        - targets: ["alertmanager:9093"]
```

يحدد `evaluation_interval` عدد مرات فحص القواعد؛ ومن دونه تُفحص مرة في الدقيقة. والمسار في `rule_files` نسبي إلى ملف الإعدادات. بعد ذلك، أضف Alertmanager إلى `compose.yaml`، وأعطه ملف إعدادات خاصًا به:

```yaml title="compose.yaml"
  alertmanager:
    image: prom/alertmanager:v0.35.1
    ports:
      - "127.0.0.1:9093:9093"
    volumes:
      - ./alertmanager:/etc/alertmanager:ro
```

```yaml title="alertmanager/alertmanager.yml"
route:
  receiver: default
  group_by: [alertname]

receivers:
  - name: default
```

يدخل كل تنبيه من `route` ويذهب إلى **مستقبِل** (receiver). ويضع `group_by` التنبيهات التي تحمل الاسم نفسه في إشعار واحد، فإذا توقف عشرون خادمًا في وقت واحد وصلت رسالة واحدة لا عشرون. وافتراضيًا، ينتظر Alertmanager مدة 30 ثانية لتصل تنبيهات أخرى من المجموعة الجديدة قبل أن يرسل أي شيء، ويكرر التنبيه الذي ما زال قائمًا كل أربع ساعات. والمستقبِل `default` لا يُبلغ أحدًا بعد، وهذا يكفي للبداية. افحص إعدادات Prometheus والقواعد قبل إعادة التشغيل:

```bash
docker compose exec prometheus promtool check config /etc/prometheus/prometheus.yml
docker compose up --detach
docker compose restart prometheus
```

## مشاهدة تنبيه ينطلق

افتح <http://localhost:9090/alerts>. يُفشل التطبيق طلبًا من كل عشرة عن قصد، لذا يصبح `HighErrorRate` قيد الانتظار فورًا، ثم ينطلق بعد خمس دقائق. الآن أوقف التطبيق بالأمر `docker compose stop app`. خلال دقيقة يصبح `TargetDown` قيد الانتظار، وبعد دقيقة أخرى ينطلق. أما Alertmanager، على <http://localhost:9093>، فلا يستقبل إلا التنبيهات المُطلَقة: فهو يعرض `TargetDown` الآن، و`HighErrorRate` بعد انقضاء دقائقه الخمس. شغّل التطبيق من جديد بالأمر `docker compose start app`، فيزول `TargetDown`.

## إرسال إشعار

لتصلك في Slack رسالة عن التنبيهات الحرجة، أضف مسارًا فرعيًا (child route) ومستقبِلًا:

```yaml title="alertmanager/alertmanager.yml"
route:
  receiver: default
  group_by: [alertname]
  routes:
    - matchers: ['severity="critical"']
      receiver: on-call

receivers:
  - name: default
  - name: on-call
    slack_configs:
      - api_url_file: /etc/alertmanager/slack-url
        channel: "#on-call"
        text: "{{ .CommonAnnotations.summary }}"
        send_resolved: true
```

يذهب التنبيه إلى أول مسار فرعي يطابقه، وإلا فإلى المستقبِل الرئيسي. وعنوان webhook الذي يعطيك إياه Slack كلمة مرور: فكل من يملكه يستطيع أن يكتب رسائل في قناتك. اكتبه في `alertmanager/slack-url` لا في ملف الإعدادات، وأضف هذا الملف إلى `.gitignore`. وللبريد الإلكتروني وPagerDuty ومعظم المستقبِلات الأخرى إعدادات مماثلة تنتهي بـ`_file` لكلمات المرور والمفاتيح. نفّذ `docker compose restart alertmanager` لتحميل الإعدادات الجديدة.

## جرّب بنفسك

1. ارفع عتبة (threshold) `HighErrorRate` إلى `0.2`، ثم افحص الإعدادات وأعد تشغيل Prometheus. ماذا يحدث للتنبيه، ولماذا؟
2. في <http://localhost:9093>، استخدم **New Silence** لكتم `TargetDown` مدة ساعة، ثم أوقف التطبيق. ماذا ترى في Prometheus، وماذا ترى في Alertmanager؟
3. اكتب قاعدة تنطلق عندما يبقى المئين 95 لزمن الاستجابة، من الدرس السابق، فوق 0.4 ثانية مدة خمس دقائق. افحصها بالأمر `docker compose exec prometheus promtool check rules /etc/prometheus/alerts.yml`.

التالي: [رسم كل شيء في Grafana](05-dashboards-with-grafana.md).
