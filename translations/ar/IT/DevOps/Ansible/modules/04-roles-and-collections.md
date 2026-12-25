---
translationOf: 1af27a5051fe
title: الأدوار والتجميعات
description: قسّم المشروع إلى أدوار قابلة لإعادة الاستخدام، وثبّت من Ansible Galaxy وحدات كتبها آخرون.
---

# الأدوار والتجميعات

في مشروعك الآن ملفا playbook، وقالب، وملف إعدادات، ومتغيرات. ومع نمو المشروع يصعب قراءة ملفات playbook الطويلة، ولا يمكنك أن تعيد استخدام أجزائها في مشروع آخر. و**الأدوار** (roles) تحل المشكلتين معًا.

## ما هو الدور

الدور مجلد له بنية ثابتة. ولأن Ansible يعرف مكان كل شيء فيه، تستطيع المهام أن تشير إلى ملفات الدور بأسمائها فقط. وينشئ `ansible-galaxy` هذه البنية لك:

```console
$ ansible-galaxy role init roles/webserver
- Role roles/webserver was created successfully
$ ansible-galaxy role init roles/common
- Role roles/common was created successfully
```

يحصل كل دور على عدة مجلدات. وهذه هي المجلدات التي ستستخدمها:

```text
roles/webserver/
├── defaults/main.yml      default values of the role's variables
├── files/                 files to copy as they are
├── handlers/main.yml      the role's handlers
├── tasks/main.yml         the role's tasks
└── templates/             Jinja2 templates
```

أما المجلدات الأخرى (`meta` و`tests` و`vars`، والملف `README.md`) فيمكن أن تبقى كما هي.

## نقل خادم الويب إلى دور

1. انقل `files/site.conf` إلى `roles/webserver/files/`، و`templates/index.html.j2` إلى `roles/webserver/templates/`.
2. ضع مهام `webservers.yml` في `roles/webserver/tasks/main.yml`، ومعالجه في `roles/webserver/handlers/main.yml`. كلا الملفين قائمة عادية تبدأ من الهامش الأيسر، دون `tasks:` أو `handlers:` قبلها.
3. اختصر المسارات في المهام: `src: site.conf` و`src: index.html.j2`. فالدور يجدها في مجلداته الخاصة.
4. أعطِ متغير الدور قيمة افتراضية، حتى يعمل الدور حتى حيث لا يضبطه أحد:

```yaml title="roles/webserver/defaults/main.yml"
greeting: Hello
```

للقيم الافتراضية أدنى أولوية بين كل المتغيرات. فتظل قيم `group_vars` و`host_vars` هي الغالبة.

افعل الشيء نفسه مع حسابات الفريق: تنتقل مهمة `users.yml` إلى `roles/common/tasks/main.yml`، مع `team: []` في `roles/common/defaults/main.yml`. ثم استبدل بملفي playbook ملفًا واحدًا يحدد الأدوار التي تحصل عليها كل مجموعة:

```yaml title="site.yml"
- name: Apply the basics to every server
  hosts: all
  become: true
  roles:
    - common

- name: Set up the web servers
  hosts: web
  become: true
  roles:
    - webserver
```

احذف `webservers.yml` و`users.yml`، ونفّذ `ansible-playbook site.yml`. تُظهر المهام الآن الدور الذي جاءت منه، كما في `TASK [webserver : Configure the site]`، ويقول الملخص `changed=0`. فالخوادم كانت أصلًا في الحالة التي وصفتها، ونقل الوصف إلى أدوار لم يغيّرها. وهذه طريقة جيدة للتحقق من إعادة التنظيم.

## التجميعات

يأتي ansible-core مع وحدات `ansible.builtin`: الملفات، والحزم، والخدمات، والمستخدمون، وما شابه ذلك. أما الوحدات الخاصة بكل ما سوى ذلك، من مزوّدي الخدمات السحابية وقواعد البيانات إلى أجهزة الشبكات، فتُنشر في **تجميعات** (collections) على [Ansible Galaxy](https://galaxy.ansible.com/). و`community.general` من أكبرها.

اكتب التجميعات التي يحتاج إليها المشروع في ملف، مع إصداراتها، حتى يثبّت الجميع التجميعات نفسها:

```yaml title="requirements.yml"
collections:
  - name: community.general
    version: 14.1.0
```

```console
$ ansible-galaxy collection install -r requirements.yml
...
community.general:14.1.0 was installed successfully
```

الخيار `-r` اختصار للخيار `--requirements-file`. وتُثبَّت التجميعات في `~/.ansible/collections` على عقدة التحكم. وإذا أعدت إنشاء حاوية التحكم، فنفّذ الأمر من جديد: فهذا بالضبط هو الغرض من `requirements.yml`.

ولكل وحدة توثيقها على عقدة التحكم أيضًا. يصف `ansible-doc community.general.timezone` الوحدة التي تضبط المنطقة الزمنية للخادم. أضف في نهاية الدور `common` مهمة تستخدمها، حتى تستخدم سجلات كل خوادمك الساعة نفسها:

```yaml title="roles/common/tasks/main.yml"
- name: Use the same time zone on every server
  community.general.timezone:
    name: "{{ server_timezone }}"
```

أضف `server_timezone: Etc/UTC` إلى `roles/common/defaults/main.yml`، وشغّل `site.yml` من جديد. ومن دون التجميعة، كان Ansible سيتوقف برسالة `couldn't resolve module/action 'community.general.timezone'`.

> [!TIP]
> يستضيف Galaxy أيضًا أدوارًا كتبها آخرون. قبل أن تستخدم أحدها، اقرأ مهامه: فهو يعمل بالصلاحيات نفسها التي تعمل بها شيفرتك.

## جرّب بنفسك

1. نفّذ `ansible-galaxy collection list`. أي تجميعة ثبّتها Ansible دون أن يُطلب منه ذلك؟ ولماذا؟
2. اضبط `server_timezone` على منطقتك الزمنية في `group_vars/all.yml`، مثل `Europe/Paris`، ثم شغّل `site.yml` وتحقق بالأمر `ansible all -a date`.
3. نفّذ `ansible-doc --list community.general | wc -l`. كم وحدة تحتوي هذه التجميعة وحدها؟

التالي: [الأسرار وتنظيم المشروع](05-secrets-and-layout.md).
