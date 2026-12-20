---
translationOf: 86129d4a6b56
title: Docker Compose
description: صف تطبيقًا مكوّنًا من عدة حاويات في ملف واحد، وشغّله بأمر واحد.
---

# Docker Compose

تتكون التطبيقات الحقيقية من أجزاء: خادم ويب، وقاعدة بيانات، وربما ذاكرة تخزين مؤقت (cache). وتشغيل كل جزء بأمر `docker run` طويل خاص به عمل ممل ويسهل الخطأ فيه. أما **Compose** فيجمع الإعداد كله في ملف.

## تطبيق ويب وقاعدة بياناته

```yaml title="compose.yaml"
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://app:example@db:5432/app
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: example
      POSTGRES_DB: app
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      timeout: 3s
      retries: 5

volumes:
  pgdata:
```

يمكنك [تنزيل هذا الملف](../compose.yaml) وتعديله. ثم نفّذ من المجلد الذي يحتويه:

```bash
docker compose up --detach    # build, create and start everything
docker compose logs --follow  # combined logs
docker compose down           # stop and remove the containers
```

يُبقي `down` على وحدات التخزين (volumes) التي لها اسم، فلا تضيع قاعدة البيانات. أضف `--volumes` إذا أردت حذفها أيضًا.

## الحاويات يجد بعضها بعضًا بالاسم

انظر إلى العنوان في `DATABASE_URL`: اسم المضيف هو ببساطة `db`. يضع Compose كل الخدمات (services) على شبكة خاصة يكون فيها **اسم كل خدمة اسمَ مضيف** (hostname).

ولهذا أيضًا لا يوجد قسم `ports` في قاعدة البيانات. فخدمة الويب تصل إليها عبر الشبكة الخاصة، ولا يحتاج أي شيء في الخارج إلى الوصول إليها.

> [!IMPORTANT]
> داخل الحاوية، يعني `localhost` *تلك الحاوية نفسها*، لا جهازك ولا الخدمات الأخرى. واستخدام `localhost` في مكان اسم الخدمة هو أكثر الأخطاء شيوعًا في Compose.

## الانتظار حتى تصبح الخدمة جاهزة

الحاوية التي بدأت ليست بالضرورة جاهزة. يحتاج PostgreSQL إلى لحظة قبل أن يقبل الاتصالات. يخبر `healthcheck` برنامج Docker كيف يفحص ذلك، ويجعل `condition: service_healthy` الخدمة `web` تنتظر حتى ينجح الفحص.

## جرّب بنفسك

1. أضف خدمة باسم `cache` تستخدم الصورة `redis:8-alpine`.
2. من الخدمة `web`، بأي اسم مضيف وأي منفذ ستتصل؟ يستمع Redis على المنفذ 6379.
3. نفّذ `docker compose down`، ثم `up` من جديد. هل ما زالت البيانات في قاعدة البيانات؟

عندما تنتهي، تحقق مما تتذكره في [الاختبار](../quizzes/quiz.md).
