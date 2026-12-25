---
translationOf: 3ac426dbb002
title: المتغيرات ومعلومات المضيف والقوالب
description: اجعل playbook واحدًا يناسب أجهزة كثيرة باستخدام المتغيرات ومعلومات المضيف وقوالب Jinja2 والشروط والحلقات.
---

# المتغيرات ومعلومات المضيف والقوالب

يعرض خادما الويب الآن الصفحة نفسها. لكن الخوادم الحقيقية نادرًا ما تكون متطابقة: فلها أسماء وأحجام وأدوار مختلفة، وأحيانًا توزيعات مختلفة. وبدلًا من كتابة playbook لكل خادم، تكتب playbook واحدًا وتتركه يتكيف.

## المتغيرات

أسهل مكان للمتغيرات هو بجانب قائمة المضيفين (inventory)، في مجلدين يقرؤهما Ansible من تلقاء نفسه: `group_vars/<group>.yml` لمجموعة، و`host_vars/<host>.yml` لمضيف واحد.

```yaml title="group_vars/web.yml"
greeting: Hello from Ansible
```

```yaml title="host_vars/web2.yml"
greeting: Bonjour from Ansible
```

تعرض الوحدة `debug` القيمة التي يحصل عليها كل مضيف في النهاية:

```console
$ ansible web -m ansible.builtin.debug -a "var=greeting"
web1 | SUCCESS => {
    "greeting": "Hello from Ansible"
}
web2 | SUCCESS => {
    "greeting": "Bonjour from Ansible"
}
```

القيمة الأكثر تحديدًا هي التي تغلب: متغير المضيف يغلب متغير المجموعة، وأي مجموعة تغلب `all`. أما القيم التي تُعطى في سطر الأوامر بالخيار `--extra-vars` (`-e`) فتغلب كل شيء.

## معلومات المضيف

هل تذكر *Gathering Facts* في بداية كل play؟ يسأل Ansible كل مضيف عن نفسه: نظام تشغيله، وعناوينه، وذاكرته، وأقراصه، وأشياء أخرى كثيرة. ويمكنك أن تطّلع على **معلومات المضيف** هذه (facts) بنفسك:

```bash
ansible web1 -m ansible.builtin.setup -a "filter=ansible_distribution*"
```

يطبع هذا الأمر، من بين أشياء أخرى، `"ansible_distribution": "Debian"` و`"ansible_distribution_version": "13.8"`. وفي ملف playbook تقرؤها من `ansible_facts` دون البادئة `ansible_`، هكذا: `ansible_facts['distribution']`. ويضبط Ansible أيضًا بعض المتغيرات الخاصة به، مثل `inventory_hostname`، وهو اسم المضيف في قائمة المضيفين.

## القوالب

**القالب** (template) ملف فيه مواضع فارغة، مكتوب بلغة Jinja2. ويُدرج `{{ ... }}` قيمة في موضعه:

```jinja title="templates/index.html.j2"
<h1>{{ greeting }}</h1>
<p>{{ inventory_hostname }} runs {{ ansible_facts['distribution'] }} {{ ansible_facts['distribution_version'] }}.</p>
```

في `webservers.yml`، انشر الصفحة بالوحدة `template` بدلًا من `copy`. فهي تملأ المواضع الفارغة لكل مضيف قبل أن تكتب الملف:

```yaml title="webservers.yml" {2,3}
    - name: Publish the home page
      ansible.builtin.template:
        src: templates/index.html.j2
        dest: /var/www/html/index.html
        mode: "0644"
```

شغّل ملف playbook مع `--diff`، ثم أعد تحميل الصفحتين. صار كل خادم يعرّف بنفسه، ويحيّيك `web2` بالفرنسية. ويمكنك أن تحذف `files/index.html`.

## الشروط

يجعل `when` المهمة تُنفَّذ فقط إذا تحقق شرط معيّن. وهو الطريقة المعتادة لدعم عدة توزيعات، لأنها تثبّت البرامج بأدوات مختلفة. استبدل بالمهمة *Install nginx* هاتين المهمتين:

```yaml title="webservers.yml"
    - name: Install nginx on Debian and Ubuntu
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true
      when: ansible_facts['os_family'] == "Debian"

    - name: Install nginx on Fedora and Red Hat
      ansible.builtin.dnf:
        name: nginx
        state: present
      when: ansible_facts['os_family'] == "RedHat"
```

الشرط تعبير بلغة Jinja2، يُكتب دون الأقواس المعقوصة. وكل أجهزة التدريب تعمل بنظام Debian، فتُبلغ المهمة الثانية بالحالة `skipping: [web1]`. تختار الوحدة `ansible.builtin.package` مدير الحزم المناسب بنفسها، لكن أسماء الحزم كثيرًا ما تختلف أيضًا، مثل `apache2` على Debian و`httpd` على Red Hat، ولذلك تبقى الشروط ضرورية.

## الحلقات

تكرر `loop` المهمة لكل عنصر في قائمة، و`item` هو العنصر الحالي. ضع أعضاء الفريق في متغير لكل المضيفين، ودع playbook جديدًا ينشئ حسابًا لكل شخص على كل جهاز:

```yaml title="group_vars/all.yml"
team:
  - amira
  - lucas
```

```yaml title="users.yml"
- name: Create the team's accounts
  hosts: all
  become: true

  tasks:
    - name: Create an account for each person
      ansible.builtin.user:
        name: "{{ item }}"
        shell: /bin/bash
      loop: "{{ team }}"
```

نفّذ `ansible-playbook users.yml`. يظهر كل حساب في سطر خاص به من المخرجات، مثل `changed: [db1] => (item=amira)`.

> [!WARNING]
> في YAML، يجب أن تكون القيمة التي تبدأ بالرمز `{{` بين علامتي اقتباس. فمن دونهما، يقرأ YAML الأقواس على أنها بداية قاموس (dictionary)، ويتوقف Ansible برسالة `YAML parsing failed`.

## جرّب بنفسك

1. أضف `host_vars/web1.yml` مع تحية من اختيارك، وشغّل `webservers.yml`. أي المضيفين يُبلغ بالحالة `changed`؟
2. أضف شخصًا ثالثًا إلى `team` وشغّل `users.yml` مرتين. كم حسابًا يُنشأ في كل مرة؟
3. شغّل `webservers.yml` مع `--extra-vars "greeting=Hi"`. أي الصفحات تتغير؟ ولماذا؟ ثم شغّله مرة أخرى دون هذا الخيار لإعادتها كما كانت.

التالي: [الأدوار والتجميعات](04-roles-and-collections.md).
