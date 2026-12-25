---
translationOf: 582e144dff81
title: تجهيز تطبيق بالقياسات
description: أضف عدّادًا ومدرّجًا تكراريًا إلى تطبيق Node.js صغير، واعرضهما، وأبقِ عدد السلاسل تحت السيطرة.
---

# تجهيز تطبيق بالقياسات

يستطيع المُصدِّر (exporter) أن يخبرك بأن المعالج مشغول. لكن شيفرتك وحدها تعرف كم طلبية استقبلت، أو كم احتاجت صفحة الدفع من الوقت لتجيب. وإضافة القياسات إلى شيفرتك تُسمى **تجهيز الشيفرة بالقياسات** (instrumenting). ولكل لغة شائعة مكتبة عميل (client library) تعمل مع Prometheus، تحفظ الأرقام في الذاكرة وتقدّم صفحة `/metrics` نيابةً عنك.

## تطبيق صغير للمراقبة

يوجد التطبيق في مجلد `app` بجانب `compose.yaml`، ويحتاج إلى مكتبة واحدة هي `prom-client`. نفّذ هذه الأوامر في مجلد `monitoring`: فهي تنشئ `app`، وتسمح لحاوية Node.js بأن تكتب فيه `package.json` و`package-lock.json`. ويجعل `--user` الملفات ملكًا لك لا للمستخدم root.

```bash
mkdir app
docker run --rm --user "$(id -u):$(id -g)" --volume "$PWD/app:/app" --workdir /app node:24-alpine npm install --package-lock-only --save-exact prom-client@15.1.3
```

ثم أضف الشيفرة وملف Dockerfile:

```js title="app/server.js"
const { createServer } = require("node:http");
const client = require("prom-client");

client.collectDefaultMetrics(); // memory, CPU and event loop of this process
const requests = new client.Counter({
  name: "http_requests_total",
  help: "HTTP requests answered, by status code",
  labelNames: ["code"],
});
const duration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Time taken to answer HTTP requests",
  buckets: [0.05, 0.1, 0.25, 0.5, 1],
});

createServer(async (request, response) => {
  if (request.url === "/metrics") {
    response.setHeader("Content-Type", client.register.contentType);
    return response.end(await client.register.metrics());
  }
  const stop = duration.startTimer();
  await new Promise((resolve) => setTimeout(resolve, Math.random() * 500)); // "work"
  const code = Math.random() < 0.1 ? 500 : 200; // one request in ten fails
  response.writeHead(code).end(`${code}\n`);
  requests.inc({ code });
  stop();
}).listen(8080, () => console.log("Listening on port 8080"));
```

```dockerfile title="app/Dockerfile"
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.js ./
USER node
EXPOSE 8080
CMD ["node", "server.js"]
```

يستغرق كل طلب حتى نصف ثانية، ويفشل طلب من كل عشرة، وهذا يعطيك شيئًا تراقبه. ويعرض التطبيق ثلاثة أنواع من المقاييس (metrics):

- `http_requests_total` **عدّاد** (counter): رقم لا يتحرك إلا صعودًا، ويعود إلى 0 عند إعادة تشغيل البرنامج. تنتهي أسماء العدّادات بـ`_total`، وتحتفظ التسمية (label) `code` بعدّ منفصل لكل رمز حالة. قد يبدو العدّ منذ البداية أقل فائدة من «الطلبات في الثانية»، لكنه لا يفقد شيئًا إذا فشلت عملية جمع. أما المعدل فيحسبه Prometheus عندما تستعلم.
- `http_request_duration_seconds` **مدرّج تكراري** (histogram). يضع كل مدة في **فئة** (bucket) من فئات تمتد هنا من 50 ميلي ثانية إلى ثانية واحدة، حتى تستطيع لاحقًا أن تسأل عن مدى بطء أبطأ الطلبات. وينتهي اسمه بوحدته، بالثواني لا بالميلي ثانية، كما ينبغي في أسماء Prometheus.
- يضيف `collectDefaultMetrics()` مقاييس عن العملية نفسها. وبعضها، مثل الذاكرة المستخدمة، **مؤشرات** (gauges): قيم تصعد وتنزل.

## إضافة التطبيق إلى المنظومة

أضف الخدمة إلى `compose.yaml`، ومهمة ثالثة إلى `prometheus/prometheus.yml`:

```yaml title="compose.yaml"
  app:
    build: ./app
    ports:
      - "127.0.0.1:8080:8080"
```

```yaml title="prometheus/prometheus.yml"
  - job_name: app
    static_configs:
      - targets: ["app:8080"]
        labels:
          env: dev
```

تضيف `labels` التسمية `env="dev"` إلى كل سلسلة من سلاسل هذا الهدف، وهذا يساعد على التمييز بين البيئات. ابنِ التطبيق وشغّله بالأمر `docker compose up --detach --build`، ثم نفّذ `docker compose restart prometheus`. بعد ذلك افتح طرفية ثانية وأرسل طلبات في حلقة. اتركها تعمل خلال الدروس التالية، وأوقفها بالضغط على Ctrl+C عندما تنتهي:

```bash
while true; do curl --silent --output /dev/null http://localhost:8080/; done
```

بعد دقيقة، انظر إلى العدّاد في صفحة مقاييس التطبيق. والمدرّج التكراري موجود أيضًا، على شكل عدة سلاسل تنتهي أسماؤها بـ`_bucket` و`_sum` و`_count`، ويشرح الدرس التالي كيف تقرؤها.

```bash
curl --silent http://localhost:8080/metrics | grep ^http_requests_total
```

```text
http_requests_total{code="200"} 234
http_requests_total{code="500"} 32
```

## التسميات وعدد السلاسل

كل تركيبة من قيم التسميات سلسلة زمنية (time series) مستقلة، لها ذاكرتها ومساحتها على القرص في Prometheus. فلا بأس بتسمية لرمز الحالة، لأن الرموز قليلة. أما تسمية تحمل عنوان URL المطلوب فلا: فكل روبوت يجرّب عنوانًا عشوائيًا سينشئ سلسلة جديدة، وسيمتلئ Prometheus شيئًا فشيئًا.

> [!CAUTION]
> لا تضع أبدًا في التسميات معرّفات المستخدمين، أو عناوين البريد الإلكتروني، أو عناوين URL كاملة، أو أي قيم أخرى لا حدّ لها. هذا **الانفجار في عدد السلاسل** (cardinality explosion) هو أكثر الطرق شيوعًا لإثقال Prometheus. احتفظ بهذه التفاصيل في السجلات.

## جرّب بنفسك

1. استعلم عن `process_resident_memory_bytes` في Prometheus. كم سلسلة تظهر، وأي تسمية تميّز بينها؟
2. أضف مؤشرًا اسمه `http_requests_in_progress`. استدعِ دالته `inc()` عندما يبدأ طلب، و`dec()` عندما ينتهي، ثم أعد بناء التطبيق، وابحث عن المؤشر في صفحة الاستعلام.
3. تريد أن تعدّ الطلبات لكل صفحة. لماذا تُعد `request.url` قيمة سيئة للتسمية `route`، وماذا يمكنك أن تستخدم بدلًا منها؟

عندما تنتهي، تحقق مما تتذكره في [الاختبار](../quizzes/quiz.md).

التالي: [الاستعلام عن مقاييسك باستخدام PromQL](03-querying-with-promql.md).
