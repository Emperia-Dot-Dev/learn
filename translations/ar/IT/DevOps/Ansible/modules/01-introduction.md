---
translationOf: a7812f145301
title: مقدمة إلى Ansible
description: ما هي إدارة الإعدادات، وكيف يعمل Ansible دون وكيل، وأول أوامرك على ثلاثة أجهزة تدريب.
---

# مقدمة إلى Ansible

سكربت الصدفة (shell script) هو أول ما يكتبه معظم الناس لإعداد الخوادم. وهو ينجح في المرة الأولى. لكن شغّله مرة أخرى، فإما أن يضيف السطر نفسه إلى ملف مرتين، أو يفشل لأن المستخدم موجود من قبل، أو يعيد تشغيل خدمة دون داعٍ.

أما أدوات **إدارة الإعدادات** (configuration management) فتعمل بطريقة مختلفة. تصف أنت النتيجة، مثل «nginx مثبّت ويعمل». فتفحص الأداة كل جهاز، ولا تتدخل إلا حيث لا يطابق الجهاز هذا الوصف. ولهذا يمكنك أن تشغّلها بأمان كلما شئت، وعلى أي عدد من الأجهزة.

## كيف يعمل Ansible

يعمل Ansible على جهاز واحد هو **عقدة التحكم** (control node)، ويتولى أمر **العقد المُدارة** (managed nodes). في كل خطوة، يتصل بالعقدة عبر SSH، وينسخ إليها برنامج Python صغيرًا يسمى **وحدة** (module)، ثم يشغّله ويحذفه. لا يبقى أي جزء من Ansible يعمل على العقد: فلا يوجد وكيل (agent) عليك أن تثبّته أو تحدّثه أو تراقبه، ولهذا يوصف Ansible بأنه *بلا وكيل* (agentless). ويمكن إدارة أي جهاز تصل إليه عبر SSH ويحتوي على Python 3 فورًا.

## تثبيت Ansible

يجب أن تعمل عقدة التحكم بنظام Linux أو macOS، وعلى Windows استخدم WSL. وAnsible حزمة Python، ويثبّتها [pipx](https://pipx.pypa.io/stable/) في مكان خاص بها:

```bash
pipx install --include-deps ansible   # the engine and a large set of collections
pipx install ansible-core             # the engine and its built-in modules only
```

لا تحتاج إلى أي منهما في هذه الدورة: ففي مختبر التدريب عقدة تحكم ثُبّت عليها ansible-core.

## أجهزة التدريب

أنشئ مجلدًا باسم `ansible-lab`، ونزّل إليه الملف [compose.yaml](../compose.yaml)، ثم شغّل المختبر من ذلك المجلد:

```bash
docker compose up --detach --build
```

يستغرق التشغيل الأول دقيقة أو دقيقتين، بينما يبني Docker الصور. وبعدها تكون لديك أربع حاويات:

| الحاوية | ما هي |
| --- | --- |
| `control` | عقدة التحكم، وعليها ansible-core 2.22 |
| `web1`، `web2` | عقدتان مُدارتان ستصبحان خادمَي ويب، على المنفذين 8080 و8081 |
| `db1` | عقدة مُدارة ثالثة |

تعمل العقد المُدارة بنظام Debian 13، وفيها خادم SSH وPython ومستخدم اسمه `ansible` يحق له استخدام `sudo`، مثل خادم سحابي جديد. عندما تبدأ عقدة التحكم، تنشئ مفتاح SSH وتعطي مفتاحه العام للعقد الأخرى. فيسجّل Ansible دخوله فعلًا عبر SSH، كما يفعل مع الخوادم الحقيقية، وكل ما تحتاج إليه على حاسوبك هو Docker.

افتح صدفة (shell) على عقدة التحكم. مجلدها الحالي `/ansible` هو مجلدك `ansible-lab` نفسه، فيمكنك أن تعدّل الملفات بمحررك المعتاد وتشغّل Ansible في هذه الصدفة:

```bash
docker compose exec control bash
```

## قائمة المضيفين

قائمة الأجهزة التي ستُدار هي **قائمة المضيفين** (inventory). أنشئ ملفين في `ansible-lab`:

```ini title="inventory.ini"
[web]
web1
web2

[db]
db1
```

```ini title="ansible.cfg"
[defaults]
inventory = inventory.ini
remote_user = ansible
interpreter_python = /usr/bin/python3
```

الأسماء بين القوسين المعقوفين هي **مجموعات** (groups)، وينتمي كل مضيف أيضًا إلى المجموعة `all`. ويغنيك `ansible.cfg` عن كتابة الخيارات نفسها كل مرة: مكان قائمة المضيفين، والمستخدم الذي يُسجَّل الدخول به، ومكان Python على العقد. ومن دون السطر الأخير يجد Ansible لغة Python بنفسه، لكنه يحذّرك من أنه اضطر إلى التخمين.

## الأوامر الفورية

تحقق من أن Ansible يستطيع الوصول إلى كل جهاز:

```console
$ ansible all --module-name ansible.builtin.ping
web1 | SUCCESS => {
    "changed": false,
    "ping": "pong"
}
...
```

الكلمة `all` هي **النمط** (pattern): المضيفون أو المجموعات التي يُعمل عليها. ويختار `--module-name` (`-m`) الوحدة. وهذا ليس أمر ping الخاص بالشبكة: فهو يسجّل الدخول ويشغّل Python ويجيب بكلمة `pong`، وهذا يثبت أن السلسلة كلها تعمل. ويدل الاسم الكامل على أن `ping` تنتمي إلى `ansible.builtin`، وهي الوحدات التي تأتي مع Ansible. والاسم المختصر يعمل أيضًا، لكن الأسماء الكاملة لا تحتمل أي لبس.

ومن دون وحدة، ينفّذ Ansible الأمر الذي تمرّره بالخيار `--args` (`-a`):

```console
$ ansible all --args "hostname"
web1 | CHANGED | rc=0 >>
web1
...
```

والآن ثبّت حزمة صغيرة على خوادم الويب:

```bash
ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true"
```

يفشل الأمر برسالة `Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)`، لأن المستخدم `ansible` ليس root. أضف `--become` (`-b`) لتشغيل الوحدة عبر `sudo`، فيُبلغ كل مضيف بالحالة `CHANGED`:

```bash
ansible web -m ansible.builtin.apt -a "name=tree state=present update_cache=true" --become
```

نفّذ الأمر نفسه مرة أخرى. هذه المرة يجيب كل مضيف بالحالة `SUCCESS` مع `"changed": false`: فقد رأت الوحدة أن `tree` مثبّت من قبل، فلم تفعل شيئًا. والحصول على النتيجة نفسها مهما كان عدد مرات التشغيل يسمى **ثبات النتيجة عند التكرار** (idempotence)، وهو ما يجعل إعادة تشغيل Ansible آمنة.

> [!NOTE]
> سجّل الدخول بمستخدم عادي، ولا تتحول إلى root إلا في الخطوات التي تحتاج إلى ذلك. هذا هو مبدأ الحد الأدنى من الصلاحيات: فالخطوة التي تعمل دون `--become` لا يمكن أن تُتلف النظام عن طريق الخطأ.

## جرّب بنفسك

1. نفّذ `uptime` على `db1` وحده، ثم على كل المضيفين باستثناء `db1`. النمط في الحالة الثانية هو `'all:!db1'`، بين علامتي اقتباس مفردتين حتى لا تعبث الصدفة بالرمز `!`.
2. احذف `tree` من خوادم الويب باستخدام `state=absent`. نفّذ الأمر مرتين. بماذا يُبلغ Ansible في كل مرة؟ ولماذا؟
3. ضع `#` قبل `remote_user` في `ansible.cfg`، ثم نفّذ ping على `db1` مرة أخرى. بأي مستخدم يسجّل Ansible دخوله الآن؟ ولماذا يفشل؟

التالي: [ملفات playbook](02-playbooks.md).
