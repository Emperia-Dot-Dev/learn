---
translationOf: 4a53634dfbb5
title: ملفات playbook
description: صف خادم ويب في ملف playbook، وشغّله كلما شئت، واطّلع على التغييرات قبل أن تنفذها.
---

# ملفات playbook

الأوامر الفورية مناسبة لإجراء سريع واحد. أما لإعداد جهاز، فأنت تريد خطوات مكتوبة، تمكن مراجعتها وتكرارها. وهذا هو **playbook**: ملف YAML يحدد كيف يجب أن تبدو مجموعة من الأجهزة.

## أول playbook

هذا الملف يحوّل خادمَي الويب إلى خادمَي nginx يعرضان صفحة من صنعك:

```yaml title="webservers.yml"
- name: Set up the web servers
  hosts: web
  become: true

  tasks:
    - name: Install nginx
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true

    - name: Configure the site
      ansible.builtin.copy:
        src: files/site.conf
        dest: /etc/nginx/sites-available/default
        mode: "0644"
      notify: Reload nginx

    - name: Publish the home page
      ansible.builtin.copy:
        src: files/index.html
        dest: /var/www/html/index.html
        mode: "0644"

    - name: Start nginx
      ansible.builtin.service:
        name: nginx
        state: started

  handlers:
    - name: Reload nginx
      ansible.builtin.service:
        name: nginx
        state: reloaded
```

ينسخ هذا الملف ملفين تنشئهما في مجلد اسمه `files`. الأول يضبط إعدادات الموقع:

```nginx title="files/site.conf"
server {
    listen 80 default_server;
    root /var/www/html;
    index index.html;
    add_header X-Managed-By "Ansible";
}
```

والثاني، `files/index.html`، هو الصفحة نفسها. ويكفي فيه سطر واحد: `<h1>Hello from Ansible</h1>`.

ملف playbook قائمة من **plays**. يحدد كل play المضيفين الذين يخصهم، و**المهام** (tasks) التي تُنفَّذ عليهم بالترتيب. تستدعي كل مهمة وحدة (module) واحدة مع وسائطها، واسمها في `name` هو ما تقرؤه في المخرجات. ويطبّق `become: true` الخيار `--become` على play بأكمله. ولاحظ أن المهام تصف حالات لا أفعالًا: nginx *موجود*، والصفحة *فيها هذا المحتوى*، والخدمة *تعمل*.

## التشغيل

```console
$ ansible-playbook webservers.yml
...
PLAY RECAP *********************************************************************
web1                       : ok=6    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web2                       : ok=6    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

افتح <http://localhost:8080> و<http://localhost:8081>: سيعرض الخادمان صفحتك. وأول مهمة في المخرجات، *Gathering Facts*، هي Ansible وهو يجمع معلومات عن كل مضيف، وستستخدمها في الدرس التالي.

والآن شغّل ملف playbook مرة ثانية. ستُبلغ كل مهمة بالحالة `ok`، ويقول الملخص `changed=0`: لم يكن هناك شيء يلزم فعله، فلم يُفعل شيء. وإذا أبلغ playbook عن تغييرات في تشغيله الثاني، ففيه شيء لا يحقق ثبات النتيجة عند التكرار (idempotence).

## المعالجات

يجب أن يعيد nginx تحميل إعداداته عندما تتغير، لا في كل تشغيل. ولهذا وُجدت **المعالجات** (handlers). فالمهمة *Configure the site* **تُنبّه** (notify) المعالج `Reload nginx`، ولا يعمل المعالج إلا إذا أبلغت تلك المهمة بالحالة `changed`. ويعمل في نهاية play، ومرة واحدة فقط، مهما كان عدد المهام التي نبّهته.

غيّر قيمة `X-Managed-By` في `files/site.conf` وشغّل ملف playbook: ستنتهي المخرجات بالسطر `RUNNING HANDLER [Reload nginx]`. شغّله مرة أخرى، وسيبقى المعالج صامتًا.

## الأوامر هي الحل الأخير

تنفّذ `ansible.builtin.command` أي أمر. وهي مغرية، لكن Ansible لا يستطيع أن يعرف ما يفعله الأمر، فيُبلغ بالحالة `changed` في كل مرة، وقد لا يكون تكرار الأمر آمنًا:

```yaml
- name: Create the backup folder
  ansible.builtin.command: mkdir /srv/backups
```

يفشل التشغيل الثاني برسالة `mkdir: cannot create directory ‘/srv/backups’: File exists`. أما الوحدة `ansible.builtin.file`، مع `path: /srv/backups` و`state: directory`، فتصف النتيجة بدلًا من ذلك، ولا تفعل شيئًا إذا كان المجلد موجودًا.

ابحث عن وحدة أولًا. وإذا لم تجد، فأخبر Ansible متى يتخطى الأمر، مثلًا بالخيار `creates: /srv/backups`، أو أخبره أن الأمر لا يغيّر شيئًا أبدًا، بالخيار `changed_when: false`.

## المعاينة قبل التغيير

أضف سطرًا إلى `files/index.html`، ثم شغّل ملف playbook مع خيارين إضافيين. يسأل `--check` كل وحدة عمّا *كانت ستغيّره*، دون أن يغيّر شيئًا، ويعرض `--diff` الفرق في كل ملف:

```console
$ ansible-playbook webservers.yml --check --diff
...
TASK [Publish the home page] ***************************************************
--- before: /var/www/html/index.html
+++ after: /ansible/files/index.html
@@ -1 +1,2 @@
 <h1>Hello from Ansible</h1>
+<p>Every server gets the same page.</p>
```

أعد تحميل الصفحة في المتصفح: لم تتغير. شغّل الأمر دون `--check` لتطبيق التغيير.

> [!WARNING]
> لا يحدث شيء فعلًا في وضع الفحص (check mode)، ولذلك قد تفشل مهمة تعتمد على مهمة سابقة، أو تخطئ في تخمينها: فعلى خادم جديد لا يُثبَّت nginx أبدًا. ويكون وضع الفحص أنفع ما يكون على خوادم سبق إعدادها.

## جرّب بنفسك

1. أضف مهمة تنشئ `/srv/backups` باستخدام `ansible.builtin.file`، وشغّل ملف playbook مرتين. بماذا يُبلغ التشغيل الثاني؟
2. استبدل بها `ansible.builtin.command: mkdir /srv/backups` وشغّل ملف playbook. ماذا يحدث؟ ثم أعطِ الوحدة وسيطين بدلًا من ذلك، `cmd: mkdir /srv/backups` و`creates: /srv/backups`، وشغّله من جديد.
3. نفّذ في طرفيتك `curl --head http://localhost:8080`. أي ترويسة أضافتها إعداداتك؟

أنت الآن تعرف ما يكفي [للاختبار الأول](../quizzes/quiz.md).

التالي: [المتغيرات والقوالب](03-variables-and-templates.md).
