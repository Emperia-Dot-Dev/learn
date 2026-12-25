---
translationOf: 8a78f8626a46
title: الأسرار وتنظيم المشروع
description: احفظ كلمات المرور مشفّرة باستخدام Ansible Vault، ونظّم مشروعًا يستطيع فريق أن يعمل عليه.
---

# الأسرار وتنظيم المشروع

عاجلًا أو آجلًا، سيحتاج playbook إلى كلمة مرور. فإذا كتبتها في `group_vars`، فستنتهي في Git، حيث يستطيع كل من له وصول إلى المستودع أن يقرأها، في كل نسخة منه وفي سجل الإيداعات، وإلى الأبد. أما **Ansible Vault** فيتيح لك أن تودِع الأسرار في المستودع وهي مشفّرة.

## صفحة للمسؤولين فقط

يستطيع nginx أن يعرض نشاطه في صفحة حالة. ويجب ألا يراها إلا المسؤولون، فاحمها بكلمة مرور. أضف `location` إلى إعدادات الموقع:

```nginx title="roles/webserver/files/site.conf" {7-11}
server {
    listen 80 default_server;
    root /var/www/html;
    index index.html;
    add_header X-Managed-By "Ansible";

    location = /status {
        stub_status;
        auth_basic "Admins only";
        auth_basic_user_file /etc/nginx/htpasswd;
    }
}
```

تكتب الوحدة `community.general.htpasswd` ملف كلمات المرور. وهي تحتاج إلى مكتبة Python المسماة passlib على العقدة المُدارة، فثبّتها مع nginx: في أول مهمة من مهام الدور، اجعل `name` قائمة، هكذا: `name: [nginx, python3-passlib]`. ثم أضف مهمة قبل *Configure the site*:

```yaml title="roles/webserver/tasks/main.yml"
- name: Give the admin a password
  community.general.htpasswd:
    path: /etc/nginx/htpasswd
    name: admin
    password: "{{ admin_password }}"
    hash_scheme: sha512_crypt
    owner: root
    group: www-data
    mode: "0640"
```

لا يحفظ الملف إلا قيمة تجزئة (hash) لكلمة المرور. ويقرؤه nginx بصفته المستخدم `www-data`، ولذلك يحق لهذه المجموعة أن تقرأه، ولا يحق ذلك لأحد غيرها.

## تشفير كلمة المرور

حوّل `group_vars/web.yml` إلى مجلد: انقله إلى `group_vars/web/vars.yml`. يقرأ Ansible كل الملفات في هذا المجلد. ثم أنشئ بجانبه ملفًا مشفّرًا:

```console
$ ansible-vault create group_vars/web/vault.yml
New Vault password:
Confirm New Vault password:
```

اختر كلمة مرور للخزنة (vault) وتذكّرها. سيُفتح محرر: اكتب سطرًا واحدًا، `vault_admin_password:` تليها كلمة مرور طويلة من اختيارك، ثم احفظ بالضغط على `Ctrl+O` ثم `Enter`، واخرج بالضغط على `Ctrl+X`. افتح الملف في محررك المعتاد، ولن ترى إلا هذا:

```text title="group_vars/web/vault.yml"
$ANSIBLE_VAULT;1.1;AES256
33353261353062623236633038323764663434623562656665356164326336356534313331636261
...
```

أخيرًا، أعطِ السر اسمًا واضحًا في `group_vars/web/vars.yml`:

```yaml title="group_vars/web/vars.yml" {2}
greeting: Hello from Ansible
admin_password: "{{ vault_admin_password }}"
```

هذه العادة تفيدك لاحقًا: يمكنك أن تبحث عن `admin_password` وتجد مكان تعريفه، مع أن ملف الخزنة نفسه غير مقروء. يعرض `ansible-vault view` ملفًا مشفّرًا، ويعدّله `ansible-vault edit`، ويشفّر `ansible-vault encrypt` ملفًا موجودًا من قبل.

## التشغيل بكلمة مرور الخزنة

```console
$ ansible-playbook site.yml
...
[ERROR]: Attempting to decrypt but no vault secrets found.
$ ansible-playbook site.yml --ask-vault-pass
Vault password:
```

من الآن فصاعدًا، يحتاج كل أمر يتعلق بخوادم الويب إلى كلمة مرور الخزنة، ومن ذلك الأوامر الفورية، لأن Ansible يحمّل متغيرات هذه الخوادم.

جرّب الآن الصفحة من طرفيتك. يحصل `curl http://localhost:8080/status` على صفحة *401 Authorization Required* من nginx، ويطلب `curl --user admin http://localhost:8080/status` كلمة المرور، ثم يعرض عدّادات nginx. ولا تظهر كلمة المرور في مخرجات Ansible، لأن الوحدة تعلّمها على أنها سر. وفي مهامك أنت، يخفي `no_log: true` وسائط المهمة ونتائجها.

> [!CAUTION]
> لتشغيل ملفات playbook دون كتابة كلمة المرور، في التكامل المستمر (CI) مثلًا، يقرأ `--vault-password-file` كلمة مرور الخزنة من ملف. أبقِ هذا الملف خارج Git، واحفظه في إعدادات الأسرار الخاصة بنظام CI لديك.

## مشروع منظّم

هذا هو المشروع الذي بنيته، وهي البنية التي تتبعها معظم مشاريع Ansible:

```text
ansible-lab/
├── ansible.cfg
├── inventory.ini
├── requirements.yml        collections, with their versions
├── site.yml                which roles each group gets
├── group_vars/
│   ├── all.yml
│   └── web/
│       ├── vars.yml
│       └── vault.yml       encrypted
├── host_vars/
│   └── web2.yml
├── roles/
│   ├── common/
│   └── webserver/
└── compose.yaml            the practice machines, not part of Ansible
```

تحدد ملفات playbook *أي* الأدوار تذهب إلى أين، وتحدد الأدوار *الكيفية*، وتحدد المتغيرات *ما يختلف*. وعندما تدير عدة بيئات، فأعطِ كل بيئة مجلدًا خاصًا لقائمة مضيفيها، مثل `inventories/staging/` و`inventories/production/`، مع `group_vars` خاص بها.

## جرّب بنفسك

1. غيّر كلمة مرور المسؤول باستخدام `ansible-vault edit` وشغّل `site.yml`. أي مهمة تُبلغ بالحالة `changed`؟ وهل تعمل كلمة المرور الجديدة، مع أن nginx لم يُعِد تحميل إعداداته؟
2. نفّذ `ansible-playbook site.yml --ask-vault-pass -v` لمزيد من التفاصيل. هل تجد كلمة المرور في أي مكان من المخرجات؟
3. غيّر كلمة مرور الخزنة بالأمر `ansible-vault rekey group_vars/web/vault.yml`. عندما يغادر أحدهم الفريق، لماذا لا يكفي هذا وحده؟

عندما تكون مستعدًا، خض [الاختبار النهائي](../quizzes/final-quiz.md). وعندما تنتهي من المختبر، اخرج من عقدة التحكم بالأمر `exit`، ثم نفّذ `docker compose down --volumes` لحذفه.
