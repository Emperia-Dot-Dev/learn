---
translationOf: f355a19b8164
title: المتغيرات والمُخرَجات
description: أعطِ الإعداد مُدخلات ومُخرَجات، وأبقِ كلمات المرور خارج الشيفرة.
---

# المتغيرات والمُخرَجات

حتى الآن كانت كل قيمة مكتوبة في الشيفرة مباشرة. وهذا لا بأس به مرة واحدة، لكنه لا يصلح عندما يجب أن يعمل الإعداد نفسه كنسخة للتطوير ونسخة للإنتاج، على منفذين مختلفين. **المتغيرات** (variables) هي مُدخلات الإعداد، و**المُخرَجات** (outputs) هي ما يعيده إليك.

أنشئ مجلدًا اسمه `sites`، وانسخ الكتلتين `terraform` و`provider` من الدرس 1 إلى ملف اسمه `providers.tf`، ثم نفّذ `terraform init` هناك. يقرأ Terraform كل ملفات `.tf` الموجودة في المجلد كإعداد واحد، لذا يمكنك تقسيم الشيفرة إلى ملفات حسب الغرض.

## متغيرات الإدخال

```terraform title="variables.tf"
variable "environment" {
  description = "The environment this site belongs to: dev or prod."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "prod"], var.environment)
    error_message = "The environment must be \"dev\" or \"prod\"."
  }
}

variable "port" {
  description = "The port on your machine that the site is published on."
  type        = number
}
```

يرفض `type` القيم من النوع الخطأ، ويجعل `default` المتغير اختياريًا، ويضيف `validation` قاعدة من وضعك. نفّذ لاحقًا `terraform plan -var environment=staging`، وسيتوقف Terraform برسالتك: `The environment must be "dev" or "prod".`

## استخدام المتغيرات

```terraform title="main.tf"
locals {
  prefix = "tf-${var.environment}"
}

resource "docker_image" "nginx" {
  name = "nginx:1.31-alpine"
}

resource "docker_container" "site" {
  name  = "${local.prefix}-site"
  image = docker_image.nginx.image_id

  ports {
    internal = 80
    external = var.port
  }
}
```

تقرأ الشيفرة المتغير بالصيغة `var.port`، وتضع `${...}` قيمة داخل سلسلة نصية. أما **القيمة المحلية** (local value)، مثل `local.prefix`، فتعطي اسمًا لتعبير تستخدمه أكثر من مرة.

## إعطاء القيم

ليس للمتغير `port` قيمة افتراضية، لذا يحتاج إلى قيمة. يحمّل Terraform الملف `terraform.tfvars` من تلقاء نفسه، وكذلك أي ملف ينتهي بـ`.auto.tfvars`:

```terraform title="terraform.tfvars"
port = 8080
```

وهناك طرق أخرى. فالقيم المكتوبة في سطر الأوامر، مثل `-var port=8081` أو `-var-file=prod.tfvars`، تتقدم على الملفات. والملفات تتقدم على متغيرات البيئة مثل `TF_VAR_port=8081`. أما المتغير الذي لا قيمة له على الإطلاق، فيسألك Terraform عن قيمته عندما تنفّذ `plan`.

> [!WARNING]
> ملف `.tfvars` آخر لا يصنع بيئة ثانية. لهذا المجلد حالة واحدة، لذا فإن `terraform apply -var environment=prod` يحذف موقع التطوير و*يضع مكانه* موقع إنتاج. تحتاج كل بيئة (environment) إلى حالة خاصة بها، في مجلد خاص بها مثلًا.

## المُخرَجات

```terraform title="outputs.tf"
output "url" {
  description = "Where to open the site."
  value       = "http://localhost:${var.port}"
}
```

يطبع `terraform apply` المُخرَجات في النهاية: `url = "http://localhost:8080"`. ويطبعها `terraform output` مرة أخرى في أي وقت، ويطبع `terraform output -raw url` القيمة وحدها، لاستخدامها في السكربتات. والمُخرَجات هي أيضًا الطريقة التي يسلّم بها إعدادٌ قيمًا إلى إعداد آخر، كما سيوضح الدرس التالي.

## القيم الحساسة

تحتاج قاعدة البيانات إلى كلمة مرور، ويجب ألا تكون كلمة المرور في الشيفرة أبدًا. عرّف المتغير دون قيمة افتراضية، وعلّمه بأنه `sensitive`:

```terraform title="database.tf"
variable "db_password" {
  description = "Password of the postgres user in the database container."
  type        = string
  sensitive   = true
}

resource "docker_image" "postgres" {
  name         = "postgres:18-alpine"
  keep_locally = true
}

resource "docker_container" "db" {
  name  = "${local.prefix}-db"
  image = docker_image.postgres.image_id
  env   = ["POSTGRES_PASSWORD=${var.db_password}"]
}
```

يُبقي `keep_locally = true` الصورة على جهازك عندما تنفّذ `destroy`. اضبط كلمة المرور عبر متغير بيئة، واكتبها بطريقة لا تُظهرها على الشاشة ولا تحفظها في سجل أوامر الصدفة (shell):

```bash
read -rs TF_VAR_db_password
export TF_VAR_db_password
```

تعرض الخطة الآن `env = (sensitive value)`. ويجب أن يُعلَّم أي مُخرَج يحتوي على كلمة المرور بـ`sensitive = true` أيضًا، وإلا رفض Terraform إعداد الخطة.

> [!CAUTION]
> لا يفعل `sensitive` سوى إخفاء القيمة على الشاشة. أما الحالة فتخزّنها كنص واضح غير مشفّر: نفّذ `grep POSTGRES_PASSWORD terraform.tfstate` وانظر بنفسك. من يستطيع قراءة الحالة يستطيع قراءة كل سر فيها.

## جرّب بنفسك

1. نفّذ `terraform apply`، وافتح العنوان الذي يطبعه، ثم طبّق مرة أخرى مع `-var port=8081`. لماذا تُستبدل الحاوية؟
2. نفّذ `TF_VAR_port=8082 terraform plan`. لماذا لا يتغير شيء؟
3. أضف مُخرَجًا يحتوي على اسم حاوية قاعدة البيانات. هل يحتاج إلى `sensitive = true`؟ وجرّب أيضًا مُخرَجًا يحتوي على `docker_container.db.env`.

التالي: [النسخ المتعددة والوحدات](04-many-copies-and-modules.md).
