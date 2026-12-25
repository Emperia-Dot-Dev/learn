---
translationOf: 9d7396cafce6
title: الاختبار النهائي
description: المتغيرات والقوالب والأدوار والتجميعات وVault. أكمل الدروس أولًا.
---

## أي قيمة تغلب

يضبط الدور `webserver` القيمة `greeting: Hello` في `defaults/main.yml`. ويضبط `group_vars/web.yml` القيمة `greeting: Hello from Ansible`، ويضبط `host_vars/web2.yml` القيمة `greeting: Bonjour from Ansible`. أي تحية يعرضها `web2`؟

- [ ] `Hello`، لأن الدور هو الأقرب إلى القالب
- [ ] `Hello from Ansible`، لأن `web2` ينتمي إلى المجموعة `web`
- [x] `Bonjour from Ansible`

Explanation: القيمة الأكثر تحديدًا هي التي تغلب. فمتغير المضيف يغلب متغير المجموعة، وللقيم الافتراضية في الأدوار أدنى أولوية على الإطلاق، وهذا ما يجعلها قيمًا افتراضية جيدة. أما القيم التي تُعطى أقرب إلى المهمة، مثل `--extra-vars` في سطر الأوامر، فكانت ستغلب متغير المضيف.

## علامات الاقتباس

أي مهمة مكتوبة بصيغة YAML صحيحة؟

- [ ] دون علامات اقتباس

  ```yaml
  - name: Create an account for each person
    ansible.builtin.user:
      name: {{ item }}
    loop: "{{ team }}"
  ```

- [x] مع علامات اقتباس

  ```yaml
  - name: Create an account for each person
    ansible.builtin.user:
      name: "{{ item }}"
    loop: "{{ team }}"
  ```

Explanation: في YAML، القيمة التي تبدأ بالرمز `{` قاموس. والقيمة التي تبدأ بالرمز `{{` يجب أن توضع بين علامتي اقتباس، حتى يمررها YAML إلى Ansible نصًا، فتملؤها Jinja2.

## ملف playbook واحد لتوزيعتين

يجب أن يثبّت playbook الحزمة `apache2` على Debian والحزمة `httpd` على Red Hat. كيف يميّز بين الأجهزة؟

- [x] بالشرط `when: ansible_facts['os_family'] == "Debian"` على مهمة، و`"RedHat"` على الأخرى
- [ ] لا حاجة إلى ذلك: فالوحدة `ansible.builtin.package` تترجم أسماء الحزم بين التوزيعات
- [ ] يجب أن تضع أجهزة Debian وأجهزة Red Hat في ملفات playbook منفصلة

Explanation: تُجمع معلومات المضيف (facts) من كل مضيف في بداية play، فيتكيف الشرط على `os_family` مع أي جهاز تعمل عليه المهمة. وتختار `ansible.builtin.package` مدير الحزم المناسب، لكنها تثبّت الاسم الذي تعطيها إياه، وكثيرًا ما تختلف الأسماء بين التوزيعات.

## الأدوار

أي مما يلي صحيح؟

- [x] من السهل تجاوز القيم الافتراضية للدور من `group_vars` أو `host_vars`
- [x] تجد المهمة داخل الدور `src: index.html.j2` في مجلد `templates` الخاص بالدور
- [ ] يجب أن يُنشر الدور على Ansible Galaxy قبل أن يستخدمه أي playbook
- [ ] يبدأ `tasks/main.yml` في الدور بالكلمة `tasks:`، كما في ملف playbook

Explanation: الدور مجرد مجلد له بنية ثابتة، ويمكن أن يوجد في مجلد `roles` داخل مشروعك. والملف `tasks/main.yml` فيه قائمة عادية من المهام. ويعرف Ansible أين توجد ملفات الدور وقوالبه وقيمه الافتراضية، فلا تكتب أنت هذه المسارات.

## وحدة مفقودة

يتوقف playbook برسالة `couldn't resolve module/action 'community.general.timezone'`. ما الحل الأرجح؟

- [x] تثبيت التجميعة على عقدة التحكم، بالأمر `ansible-galaxy collection install -r requirements.yml`
- [ ] تثبيت `community.general` على كل عقدة مُدارة
- [ ] استخدام `ansible.builtin.command: timedatectl set-timezone Etc/UTC` بدلًا من ذلك

Explanation: تُثبَّت التجميعات على عقدة التحكم، وهي التي تنسخ الوحدات إلى العقد المُدارة عندما تشغّلها. واستبدال أمر بالوحدة يتحايل على الخطأ، لكنه يتخلى عن ثبات النتيجة عند التكرار، كما أن `timedatectl` ليس متوفرًا على كل الأنظمة.

## الأسرار

أي مما يلي من الممارسات الجيدة مع Ansible Vault؟

- [x] إيداع `group_vars/web/vault.yml` في Git بعد تشفيره
- [x] الإشارة إلى كل سر عبر متغير باسم واضح في `vars.yml`، مثل `admin_password: "{{ vault_admin_password }}"`
- [ ] إيداع ملف كلمة مرور الخزنة بجانب الخزنة، حتى يتمكن نظام CI من قراءته
- [ ] الاكتفاء بالأمر `ansible-vault rekey` عندما يغادر أحدهم الفريق

Explanation: إيداع ملف الخزنة المشفّر آمن، أما كلمة مرور الخزنة فهي التي يجب أن تبقى خارج Git. كلمة مرور الخزنة الجديدة تمنع العضو السابق من فتح النسخ المستقبلية، لكنه ربما رأى الأسرار نفسها، فيجب تغيير هذه الأسرار أيضًا.
