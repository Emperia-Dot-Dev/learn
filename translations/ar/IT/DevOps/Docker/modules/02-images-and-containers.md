---
translationOf: 2889e03416ab
title: الصور والحاويات
description: دورة حياة الحاوية، وأين تذهب بياناتها.
---

# الصور والحاويات

**الصورة** (image) حزمة من الملفات للقراءة فقط، ومعها قليل من الإعدادات: أي أمر يُنفَّذ عند التشغيل، وأي متغيرات تُضبط. و**الحاوية** (container) نسخة مشغَّلة من الصورة.

إذا سبق لك أن برمجت بأسلوب كائني التوجه، فستبدو لك العلاقة مألوفة. الصورة هي الصنف (class)، والحاوية هي الكائن (object). ويمكن تشغيل أي عدد من الحاويات من صورة واحدة.

## دورة الحياة

```mermaid
stateDiagram-v2
    [*] --> Created: docker create
    Created --> Running: docker start
    [*] --> Running: docker run
    Running --> Exited: docker stop أو انتهاء العملية
    Exited --> Running: docker start
    Exited --> [*]: docker rm
```

تعيش الحاوية ما دامت عمليتها الرئيسية تعمل، لا أكثر ولا أقل. عندما تنتهي تلك العملية تتوقف الحاوية، لكنها تبقى على القرص إلى أن تحذفها.

```bash
docker ps          # running containers
docker ps --all    # including the stopped ones
docker images      # images stored on this machine
```

## النظر إلى الداخل

ثلاثة أوامر تجيب عن معظم الأسئلة حول حاوية لا تعمل كما ينبغي:

```bash
docker logs --follow web     # what is it printing?
docker exec -it web sh       # open a shell inside it
docker inspect web           # every detail, as JSON
```

يبدأ `docker exec` عملية *إضافية* داخل حاوية تعمل. والخروج من هذه الصدفة (shell) لا يوقف الحاوية.

## الحاويات قابلة للاستبدال

كل ما تكتبه الحاوية يذهب إلى طبقة رقيقة تخص هذه الحاوية وحدها. فإذا حذفت الحاوية، ذهبت الطبقة معها.

هذه ميزة: يمكنك دائمًا أن تتخلص من حاوية وتبدأ واحدة نظيفة. لكنها تعني أيضًا أن قاعدة البيانات تحتاج إلى مكان آخر تحفظ فيه ملفاتها.

### وحدات التخزين

**وحدة التخزين** (volume) مساحة تخزين يديرها Docker وتبقى بعد زوال أي حاوية:

```bash
docker volume create pgdata
docker run --detach --name db \
  --env POSTGRES_PASSWORD=example \
  --volume pgdata:/var/lib/postgresql/data \
  postgres:17
```

احذف الحاوية `db`، ثم شغّل حاوية أخرى بالخيار `--volume` نفسه، وستجد البيانات في مكانها.

### ربط المجلدات

**ربط المجلد** (bind mount) يُظهر مجلدًا من جهازك داخل الحاوية. وهو مثالي أثناء التطوير، لأن التعديلات تظهر فورًا:

```bash
docker run --rm --publish 8080:80 \
  --volume "$(pwd)/site:/usr/share/nginx/html:ro" \
  nginx:alpine
```

يجعل `:ro` المجلد للقراءة فقط بالنسبة إلى الحاوية، ويحذف `--rm` الحاوية فور توقفها.

> [!WARNING]
> الأمران `docker system prune --volumes` و`docker volume rm` يحذفان البيانات نهائيًا. تحقق من محتوى وحدة التخزين قبل أن تحذفها.

## جرّب بنفسك

1. شغّل حاوية nginx من مثال ربط المجلد، مع ملف `site/index.html` من كتابتك.
2. عدّل الملف وأعد تحميل الصفحة.
3. أوقف الحاوية، ثم نفّذ `docker ps --all`. لماذا لا تظهر في القائمة؟
