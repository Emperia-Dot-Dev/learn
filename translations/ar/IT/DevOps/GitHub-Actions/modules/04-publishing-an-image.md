---
translationOf: ffe39ade6d49
title: رفع صورة
description: ارفع صورة Docker إلى GitHub Container Registry كلما نجحت الاختبارات على main، باستخدام رمز الوصول الذي يعطيه GitHub لكل مهمة، ولا شيء غيره.
---

# رفع صورة

حتى الآن يجيب سير العمل (workflow) عن سؤال واحد: هل هذا التغيير جيد؟ ويطرح التسليم المستمر (continuous delivery) السؤال التالي: أين النسخة المبنية التي أستطيع تشغيلها؟ في هذا الدرس، كل دفع (push) إلى `main` ينجح في الاختبارات يرفع صورة Docker للخادم إلى سجل الصور (registry).

## الخادم وملف Dockerfile الخاص به

أضف الخادم من دورة أساسيات Docker، وقد صار يستخدم الدالة المختبَرة، وملف Dockerfile من درسها [كتابة Dockerfile](../../Docker/modules/03-writing-a-dockerfile.md). وانسخ ملف `.dockerignore` أيضًا، حتى يبقى `node_modules` و`.git` خارج الصورة.

```js title="server.js"
import { createServer } from "node:http";
import { greet } from "./greet.js";

const port = process.env.PORT ?? 3000;

createServer((request, response) => {
  response.end(`${greet(process.env.HOSTNAME)}\n`);
}).listen(port, () => console.log(`Listening on ${port}`));
```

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

ابنِ الصورة وشغّلها مرة باستخدام `docker build` و`docker run`، كما في تلك الدورة. فملف Dockerfile الذي يفشل على جهازك سيفشل على المشغّل (runner) أيضًا، لكن بشكل أبطأ.

## تحديد متى تعمل كل مهمة

أضف وسوم الإصدارات إلى الأحداث المُطلِقة (triggers). إنها للدرس التالي، لكن مهمة الصورة يجب أن تتعامل معها من الآن:

```yaml title=".github/workflows/ci.yml"
on:
  push:
    branches: [main]
    tags: ["v*"]
  pull_request:
```

يملأ كل حدث (event) السياق (context) `github` بقيم مختلفة:

| ما حدث | `github.event_name` | `github.ref` |
| --- | --- | --- |
| طلب سحب رقمه 12 | `pull_request` | `refs/pull/12/merge` |
| دفع إلى `main` | `push` | `refs/heads/main` |
| دفع الوسم `v1.0.0` | `push` | `refs/tags/v1.0.0` |

المهمة (job) التي فيها `if:` لا تعمل إلا عندما يكون شرطها صحيحًا. يجب اختبار طلبات السحب دون أن تُرفع منها أي صورة أبدًا، لذلك تتحقق مهمة الصورة من `github.event_name == 'push'`. والمهمة التي لا تعمل تُعلَّم بأنها متخطّاة، وهذا لا يُفشل التشغيل.

## مهمة الصورة

أضف هذه المهمة تحت `jobs:` في `ci.yml`:

```yaml title=".github/workflows/ci.yml"
  image:
    needs: test
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v7
      - uses: docker/setup-buildx-action@v4
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - id: meta
        uses: docker/metadata-action@v6
        with:
          images: ghcr.io/${{ github.repository }}
          tags: |
            type=ref,event=branch
            type=semver,pattern={{version}}
            type=sha
      - uses: docker/build-push-action@v7
        with:
          context: .
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
```

- يقبل GitHub Container Registry، أي `ghcr.io`، رمز `GITHUB_TOKEN` الخاص بالمهمة نفسها، فلا توجد كلمة مرور تنشئها أو تخزّنها. ويستطيع الرمز رفع الصورة لأن هذه المهمة تطلب `packages: write`. وتتكرر `contents: read` لأن قائمة المهمة تحل محل قائمة سير العمل.
- يجهّز `setup-buildx-action` أداة BuildKit، وهي أداة البناء التي يوصي بها Docker للبناء في CI.
- يحدد `metadata-action` أسماء الصورة. فالدفع إلى `main` يعطي `main`، و`sha-` متبوعًا بقيمة التجزئة المختصرة للإيداع. والوسم `v1.2.0` يعطي `1.2.0` و`latest` ووسم `sha-`. كما يكتب اسم الصورة بأحرف صغيرة، وهو ما يشترطه Docker ولا تضمنه أسماء المستخدمين في GitHub.
- يعطي `id: meta` الخطوة اسمًا، حتى تستطيع خطوة لاحقة قراءة نتائجها على شكل `steps.meta.outputs.tags`.
- يبني `build-push-action` ملف Dockerfile الموجود في `.` ويرفع كل الوسوم.

بعد أول دفع إلى `main`، تظهر الصورة تحت **Packages** في ملفك الشخصي، مرتبطة بالمستودع. تحقق من مستوى ظهورها في إعدادات الحزمة: يستطيع أي شخص تنزيل الصورة العامة، أما الخاصة فتحتاج إلى تسجيل الدخول.

## جرّب بنفسك

1. ادفع إلى `main`، وافتح الحزمة. ما الوسوم التي تحملها الصورة؟
2. افتح طلب سحب. أي المهام تعمل؟ وأيها يُتخطى؟
3. احذف `packages: write` من مهمة الصورة وادفع إلى `main`. أي خطوة تفشل الآن؟ ولماذا؟

التالي: [نشر إصدار](05-deploying-a-release.md).
