---
translationOf: 7b5d056fd89f
title: العمل ضمن فريق
description: شارك الحالة بأمان، وافحص كل تغيير تلقائيًا، وأبقِ الأسرار خارج المستودع.
---

# العمل ضمن فريق

عندما تعمل وحدك، لا بأس بملف الحالة على حاسوبك المحمول. أما في الفريق فلا: سيكون لدى كل شخص نسخة مختلفة، وإذا طبّق شخصان تغييراتهما في الوقت نفسه، فسيمحو أحدهما عمل الآخر. ينقل هذا الدرس الحالة إلى مكان مشترك، ويترك لخط معالجة (pipeline) مهمة فحص كل تغيير.

## الحالة البعيدة والقفل

يحدد **مخزن الحالة** (backend) المكان الذي تُحفظ فيه الحالة. والمخزن الافتراضي، `local`، هو الملف الذي استخدمته حتى الآن. أما الفرق فتستخدم مخزنًا بعيدًا: مساحة تخزين سحابية على AWS أو Azure أو Google Cloud، أو HCP Terraform، أو قاعدة بيانات PostgreSQL، وغيرها. والمخزن الجيد **يقفل** (lock) الحالة أيضًا، فبينما ينفّذ شخص `apply`، ينتظر الجميع.

يمكنك تجربة ذلك باستخدام PostgreSQL في حاوية. اكتب كلمة مرور لقاعدة البيانات، ثم شغّلها:

```bash
read -rs PGPASSWORD
export PGPASSWORD
docker run --detach --name tf-state --env POSTGRES_PASSWORD="$PGPASSWORD" --publish 5432:5432 postgres:18-alpine
```

أضف كتلة `backend` فارغة إلى الكتلة `terraform` في `providers.tf`. يأتي العنوان من متغير البيئة `PG_CONN_STR`، وكلمة المرور من `PGPASSWORD`، فلا تذكر الشيفرة شيئًا عن مكان الحالة ولا عن طريقة تسجيل الدخول:

```terraform {2}
terraform {
  backend "pg" {}

  required_providers {
```

```bash
export PG_CONN_STR="postgres://postgres@localhost:5432/postgres?sslmode=disable"
terraform init -migrate-state
```

يجد `init` حالتك المحلية ويسألك: `Do you want to copy existing state to the new backend?` أجب بـ`yes`. ومن الآن فصاعدًا، يقرأ كل أمر الحالة من قاعدة البيانات ويكتبها فيها. لا يُقبل `sslmode=disable` إلا مع قاعدة بيانات على جهازك، أما قاعدة البيانات المشتركة فيجب أن تستخدم TLS.

أصبح الملف القديم `terraform.tfstate` فارغًا، لكن `terraform.tfstate.backup` ما زال يحتوي على نسخة كاملة، بما فيها كلمة المرور. احذف الملفين كليهما.

لرؤية القفل، أضف موقعًا إلى `terraform.tfvars`، ونفّذ `terraform apply`، واتركه ينتظر عند سؤاله. ثم نفّذ `terraform plan` في طرفية ثانية، بمتغيرات البيئة نفسها:

```text
Error: Error acquiring the state lock

Error message: Workspace is already locked: default
Lock Info:
  ID:        cbab608f-9189-8cbe-6089-b40f9592aee6
...
Terraform acquires a state lock to protect the state from being written
by multiple users at the same time.
```

إذا ترك تشغيلٌ متعطل قفلًا خلفه، فإن `terraform force-unlock` مع معرّف القفل يحرّره. لا تستخدمه إلا عندما تكون متأكدًا من أن أحدًا لم يعد يشغّل Terraform.

## التنسيق والتحقق

يعيد `terraform fmt` كتابة ملفاتك بالأسلوب القياسي، حتى تدور المراجعات حول المحتوى لا حول المسافات. ويتحقق `terraform validate` من الشيفرة دون الاتصال بأي واجهة API، ويكتشف الأخطاء المطبعية مثل هذا الخطأ:

```text
Error: Unsupported argument

  on main.tf line 15, in module "site":
  15:   prot  = each.value

An argument named "prot" is not expected here. Did you mean "port"?
```

## الخطط في CI

راجع الخطة، ثم طبّق بالضبط ما راجعته. يحفظ `-out` الخطة في ملف، و`apply` مع ذلك الملف لا يسأل مرة أخرى ولا يفعل شيئًا آخر:

```bash
terraform plan -out=tfplan
terraform apply tfplan
```

إذا تغيرت الحالة في هذه الأثناء، يرفض Terraform برسالة `Saved plan is stale`. يحتوي ملف الخطة على أسرار، مثل الحالة، لذا أضف `tfplan` إلى `.gitignore`.

في الفريق، يفحص خط المعالجة كل طلب سحب (pull request)، ويقرأ المراجعون الخطة بجانب الشيفرة. وهذا مثال باستخدام GitHub Actions:

```yaml title=".github/workflows/terraform.yml"
name: Terraform

on:
  pull_request:

permissions:
  contents: read

jobs:
  plan:
    runs-on: ubuntu-latest
    env:
      PG_CONN_STR: ${{ secrets.PG_CONN_STR }}
      PGPASSWORD: ${{ secrets.PGPASSWORD }}
      TF_VAR_db_password: ${{ secrets.DB_PASSWORD }}
    steps:
      - uses: actions/checkout@v7
      - uses: hashicorp/setup-terraform@v4
        with:
          terraform_version: 1.17.3
      - run: terraform fmt -check -recursive
      - run: terraform init -input=false
      - run: terraform validate
      - run: terraform plan -input=false
```

لا يغيّر `fmt -check` شيئًا، بل يفشل إذا كان أحد الملفات غير منسّق. ويجعل `-input=false` برنامج Terraform يفشل بدلًا من أن ينتظر جوابًا لا يستطيع أحد أن يعطيه. تأتي القيم من أسرار المستودع، كما ستأتي منها بيانات الاعتماد (credentials) لمزوّد سحابي. أعطِ خط المعالجة الصلاحيات التي يحتاج إليها فقط. فإعداد الخطة *يقرأ* البنية التحتية فقط، لذا يمكن أن تكون بيانات الاعتماد المستخدمة لطلبات السحب للقراءة فقط، ولا تحصل على حق التغيير إلا المهمة (job) التي تطبّق التغييرات، بعد الدمج.

## إبقاء الأسرار خارج الشيفرة

لا تكتب أبدًا كلمة مرور في ملف `.tf` أو في ملف `.tfvars` مودَع في المستودع: يحتفظ Git بكل نسخة قديمة، فلن يفيد حذفها لاحقًا. مرّر الأسرار عبر متغيرات `TF_VAR_`، أو أسرار نظام CI لديك، أو مدير أسرار (secret manager). واحمِ الحالة كما تحمي الأسرار التي تحتوي عليها: يجب ألا يتمكن من قراءتها إلا الأشخاص وخطوط المعالجة التي تشغّل Terraform.

## جرّب بنفسك

1. نفّذ `docker exec tf-state psql --username postgres --command 'select name from terraform_remote_state.states;'`. ما الذي خُزّن في قاعدة البيانات؟
2. احفظ خطة بـ`-out=tfplan`، وطبّق تغييرًا مختلفًا، ثم نفّذ `terraform apply tfplan`. ماذا يقول Terraform؟ ولماذا هذا أكثر أمانًا؟
3. أفسد المسافات البادئة في أحد الملفات عمدًا، ونفّذ `terraform fmt -check`. ثم نفّذ `terraform fmt` وانظر إلى الملف مرة أخرى.

عندما تنتهي، نفّذ `terraform destroy`، ثم `docker rm --force --volumes tf-state`. وبعد ذلك تحقق مما تعلمته في [الاختبار النهائي](../quizzes/final-quiz.md).
