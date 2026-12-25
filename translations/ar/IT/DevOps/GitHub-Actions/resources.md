---
translationOf: e59281fa6826
title: لمزيد من القراءة
---

# لمزيد من القراءة

## التوثيق الرسمي

- [توثيق GitHub Actions](https://docs.github.com/actions): المرجع لكل ما في هذه الدورة.
- [صيغة ملفات سير العمل](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax): كل المفاتيح التي يقبلها ملف سير العمل.
- [الأحداث التي تُطلق سير العمل](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows): كل حدث، مع قيمتي `GITHUB_SHA` و`GITHUB_REF` اللتين يضبطهما.
- [السياقات](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts): ما يمكنك قراءته داخل `${{ }}`، وأين.
- [العمل مع Container registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry): رفع الصور وتنزيلها ومشاركتها على `ghcr.io`.
- [إدارة البيئات](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments): المراجعون، ومؤقتات الانتظار، وقواعد النشر.

## الأمان

- [مرجع الاستخدام الآمن](https://docs.github.com/en/actions/reference/security/secure-use): قائمة GitHub نفسها بالممارسات الجيدة لملفات سير العمل.
- [استخدام pull_request_target بأمان](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target): متى يكون هذا الحدث المُطلِق آمنًا، وكيف تسوء الأمور.
- [منع pwn requests](https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/) و[المدخلات غير الموثوقة](https://securitylab.github.com/resources/github-actions-untrusted-input/): مقالتان من GitHub Security Lab تشرحان هجمات حقيقية.
- [ملفات قفل اعتماديات سير العمل](https://docs.github.com/en/actions/concepts/security/workflow-dependency-lockfiles): تثبيت كل إجراء على إيداع بعينه، ومن ذلك الإجراءات التي تستخدمها إجراءاتك.

## الأدوات

- [actionlint](https://github.com/rhysd/actionlint): يفحص ملفات سير العمل والتعبيرات والسكربتات المضمّنة قبل أن تدفعها.
- [docker/build-push-action](https://github.com/docker/build-push-action) و[docker/metadata-action](https://github.com/docker/metadata-action): كل الخيارات لبناء الصور وتخزينها مؤقتًا ووسمها.
- [قوالب سير العمل الجاهزة](https://github.com/actions/starter-workflows): القوالب التي يقترحها GitHub للغات كثيرة، وهي نقطة بداية جيدة لسير عمل جديد.
