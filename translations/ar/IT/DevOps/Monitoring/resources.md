---
translationOf: 9fbe385bacd2
title: لمزيد من القراءة
---

# لمزيد من القراءة

## التوثيق الرسمي

- [نظرة عامة على Prometheus](https://prometheus.io/docs/introduction/overview/): المفاهيم، والأجزاء التي تتكون منها منظومة Prometheus.
- [أساسيات الاستعلام](https://prometheus.io/docs/prometheus/latest/querying/basics/): مرجع PromQL، مع كل دالة وكل عامل.
- [إعدادات Prometheus](https://prometheus.io/docs/prometheus/latest/configuration/configuration/): كل مفاتيح `prometheus.yml`، ومنها الاكتشاف التلقائي للخدمات (service discovery) في السحابة وفي Kubernetes.
- [قواعد التنبيه](https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/) و[إعدادات Alertmanager](https://prometheus.io/docs/alerting/latest/configuration/): المسارات (routes) والمستقبِلات (receivers) والكتم (silences) والإخماد (inhibition).
- [الإعداد من الملفات في Grafana](https://grafana.com/docs/grafana/latest/administration/provisioning/): مصادر البيانات ولوحات المعلومات والتنبيهات، كلها من الملفات.
- [prom-client](https://github.com/siimon/prom-client) و[node_exporter](https://github.com/prometheus/node_exporter): مكتبة العميل والمُصدِّر (exporter) المستخدَمان في هذه الدورة.

## الممارسات الجيدة

- [أسماء المقاييس والتسميات](https://prometheus.io/docs/practices/naming/): الأعراف المتبعة في الأسماء والوحدات والتسميات (labels).
- [المدرّجات التكرارية والملخصات](https://prometheus.io/docs/practices/histograms/): كيف تختار الفئات (buckets)، ومتى يكون الملخص (summary) هو الأداة الأفضل.
- [التنبيه](https://prometheus.io/docs/practices/alerting/): نبّه على الأعراض التي يلاحظها المستخدمون، لا على كل سبب.
- [مراقبة الأنظمة الموزعة](https://sre.google/sre-book/monitoring-distributed-systems/): الفصل الذي يصف الإشارات الذهبية الأربع في كتاب SRE الصادر عن Google.

## للتعمق أكثر

- [اختبارات الوحدة للقواعد](https://prometheus.io/docs/prometheus/latest/configuration/unit_testing_rules/): اختبر تنبيهاتك باستخدام `promtool test rules` قبل أن تصل إلى بيئة الإنتاج.
- [المُصدِّرات والتكاملات](https://prometheus.io/docs/instrumenting/exporters/): مُصدِّرات جاهزة لقواعد البيانات وخوادم الويب وطوابير الرسائل وغيرها.
- [لوحات معلومات Grafana](https://grafana.com/grafana/dashboards/): لوحات معلومات يشاركها المجتمع، لتستوردها أو لتتعلم منها.
- [OpenTelemetry](https://opentelemetry.io/docs/): المعيار المفتوح للتتبعات والسجلات والمقاييس، عندما لا تكفي المقاييس وحدها.
