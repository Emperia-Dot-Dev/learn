---
translationOf: e855c788aa49
title: كتابة Dockerfile
description: ضع تطبيقك في صورة صغيرة يُعاد بناؤها بسرعة.
---

# كتابة Dockerfile

ملف **Dockerfile** يشبه وصفة الطبخ. كل تعليمة تضيف شيئًا إلى الصورة (image)، وينفّذ `docker build` التعليمات من الأعلى إلى الأسفل.

## نسخة أولى

هذا خادم صغير مكتوب باستخدام Node.js:

```js title="server.js"
import { createServer } from "node:http";

const port = process.env.PORT ?? 3000;

createServer((request, response) => {
  response.end(`Hello from ${process.env.HOSTNAME}\n`);
}).listen(port, () => console.log(`Listening on ${port}`));
```

وهذا ملف Dockerfile يضعه في صورة:

```dockerfile title="Dockerfile"
FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

| التعليمة | الغرض |
| --- | --- |
| `FROM` | الصورة التي يبدأ منها البناء |
| `WORKDIR` | المجلد الذي تُنفَّذ فيه التعليمات التالية |
| `COPY` | نسخ ملفات من مشروعك إلى الصورة |
| `RUN` | تنفيذ أمر *أثناء البناء* والاحتفاظ بنتيجته |
| `USER` | التوقف عن العمل بصلاحيات root |
| `EXPOSE` | توثيق المنفذ فقط، دون نشره |
| `CMD` | الأمر الذي يُنفَّذ *عند تشغيل الحاوية* |

ابنِ الصورة وشغّلها:

```bash
docker build --tag hello-server .
docker run --rm --publish 3000:3000 hello-server
```

## لماذا الترتيب مهم

تنتج كل تعليمة **طبقة** (layer)، ويعيد Docker استخدام الطبقة إذا لم يتغير شيء مما تعتمد عليه. وحالما تتغير طبقة، يُعاد بناؤها وبناء كل ما بعدها.

لهذا تُنسخ الاعتماديات (dependencies) وتُثبَّت *قبل* الشيفرة المصدرية:

```dockerfile title="Slow: any edit reinstalls everything" {1,2}
COPY . .
RUN npm ci --omit=dev
```

```dockerfile title="Fast: npm ci only reruns when the dependencies change" {1,2}
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
```

## أبعد الملفات غير المرغوبة

تنسخ التعليمة `COPY . .` كل شيء، ومن ذلك الأسرار ومجلد `node_modules` الخاص بجهازك. اكتب قائمة بما يجب استبعاده:

```text title=".dockerignore"
node_modules
.git
.env
*.log
```

> [!CAUTION]
> لا تضع أبدًا كلمات مرور أو مفاتيح API في ملف Dockerfile. يستطيع كل من يملك الصورة أن يقرأ طبقاتها، حتى إن حذفت تعليمة لاحقة الملف. مرّر الأسرار عند تشغيل الحاوية.

## البناء على مراحل

المترجمات (compilers) وأدوات الاختبار ضرورية *لبناء* التطبيق، لا لتشغيله. يستخدمها البناء متعدد المراحل (multi-stage build) في مرحلة، ثم ينسخ النتيجة وحدها إلى المرحلة التالية:

```dockerfile title="Dockerfile"
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
```

تحتوي الصورة النهائية على nginx وعلى ملفاتك المبنية. أما Node.js والشيفرة المصدرية وكل اعتماديات التطوير فلا تنتقل إليها.

## جرّب بنفسك

1. ابنِ `hello-server` مرتين متتاليتين. ما الخطوات التي تحمل علامة `CACHED`؟
2. غيّر رسالة الترحيب في `server.js` وأعد البناء. ما الذي يُعاد بناؤه الآن؟
3. انقل `COPY . .` إلى ما فوق `RUN npm ci` وكرر التجربة. قارن بين المدتين.
