---
translationOf: 50cd8b9db5a3
title: النسخ المتعددة والوحدات
description: اجمع الشيفرة في وحدة، وأنشئ منها نسخة لكل عنصر في خريطة.
---

# النسخ المتعددة والوحدات

عشرة مواقع لا تختلف إلا في الاسم والمنفذ لا تستحق عشر نسخ من الكتلة نفسها. فـ**الوحدة** (module) تجمع الكتلة مرة واحدة، ويصنع `for_each` منها عدد النسخ الذي تحتاج إليه.

## وحدة لموقع واحد

الوحدة مجلد من ملفات `.tf`. متغيراتها هي مُدخلاتها، ومُخرَجاتها هي نتائجها. وكل إعداد هو وحدة أصلًا، تسمى *الوحدة الجذرية* (root module). أنشئ داخل المجلد `sites` المجلد `modules/site`، وضع فيه أربعة ملفات:

```terraform title="modules/site/versions.tf"
terraform {
  required_providers {
    docker = {
      source = "kreuzwerker/docker"
    }
  }
}
```

```terraform title="modules/site/variables.tf"
variable "name" { type = string }
variable "image" { type = string }
variable "port" { type = number }
```

```terraform title="modules/site/main.tf"
resource "docker_container" "this" {
  name  = var.name
  image = var.image

  ports {
    internal = 80
    external = var.port
  }
}
```

```terraform title="modules/site/outputs.tf"
output "url" { value = "http://localhost:${var.port}" }
```

للملف `versions.tf` أهميته: فدونه يبحث `terraform init` عن مزوّد اسمه `hashicorp/docker`، وهو غير موجود. أما الإصدار فيبقى في الوحدة الجذرية، فهي التي تختاره للجميع.

## نسخة لكل موقع: for_each

في الوحدة الجذرية، ضع خريطة (map) مكان المتغير `port`، وأعطها قيمة:

```terraform title="variables.tf"
variable "sites" {
  description = "One nginx container per site: its name and the port it is published on."
  type        = map(number)
}
```

```terraform title="terraform.tfvars"
sites = {
  blue  = 8081
  green = 8082
}
```

في `main.tf`، ضع استدعاءً للوحدة مكان المورد `docker_container`، وغيّر المُخرَج:

```terraform title="main.tf"
module "site" {
  source   = "./modules/site"
  for_each = var.sites

  name  = "${local.prefix}-${each.key}"
  image = docker_image.nginx.image_id
  port  = each.value
}
```

```terraform title="outputs.tf"
output "urls" {
  description = "The address of each site."
  value       = { for name, site in module.site : name => site.url }
}
```

يصنع `for_each` نسخة لكل عنصر في الخريطة. وداخل الكتلة، `each.key` هو اسم الموقع و`each.value` هو منفذه. ولكل نسخة عنوانها الخاص، مثل `module.site["blue"]`. نفّذ `terraform init` حتى يجد Terraform الوحدة. تحذف الخطة الحاوية القديمة وتنشئ حاويتين جديدتين، `Plan: 2 to add, 0 to change, 1 to destroy.`، وينتهي `apply` بما يلي:

```text
urls = {
  "blue" = "http://localhost:8081"
  "green" = "http://localhost:8082"
}
```

يعمل `for_each` بالطريقة نفسها على كتلة المورد. وفي بنية تحتية حقيقية، يتغير عنوان المورد عندما تنقله إلى داخل وحدة، فيستبدله Terraform. وهنا تفيد كتلة `moved`: فهي تخبر Terraform بأن العنوانين القديم والجديد يشيران إلى الكائن نفسه.

## لماذا لا نستخدم count؟

يصنع `count = 3` نسخًا أيضًا، مرقّمة `[0]` و`[1]` و`[2]`. ومع قائمة من الأسماء، يكون هذا الرقم موضعًا في القائمة. في المثال التالي، أُنشئت ثلاث حاويات باستخدام `count = length(var.workers)` من القائمة `["anna", "bo", "chen"]`. احذف `anna`، فيتقدم كل اسم بعدها مكانًا واحدًا، وتُستبدل كل حاوية بعدها:

```text
  # docker_container.worker[0] must be replaced
      ~ name                                        = "tf-anna" -> "tf-bo" # forces replacement
  # docker_container.worker[1] must be replaced
      ~ name                                        = "tf-bo" -> "tf-chen" # forces replacement
  # docker_container.worker[2] will be destroyed
Plan: 2 to add, 0 to change, 3 to destroy.
```

أما مع `for_each`، فحذف `blue` من الخريطة يحذف `module.site["blue"]` ولا شيء غيره. استخدم `count` للنسخ المتطابقة، و`for_each` كلما كانت للنسخ أسماء.

## وحدات من أماكن أخرى

يمكن أن يكون `source` الخاص بالوحدة أيضًا [Terraform Registry](https://registry.terraform.io/) أو مستودع Git. حدّد إصدار الوحدة بدقة كما تفعل مع المزوّدين: تقبل وحدة Registry الوسيط `version`، ويقبل عنوان Git وسمًا (tag)، مثل `?ref=v1.2.0`. واقرأ الوحدة قبل أن تستخدمها، فهي تعمل ببيانات اعتمادك (credentials).

## جرّب بنفسك

1. أضف موقعًا ثالثًا إلى `terraform.tfvars`. ما عنوانه في الخطة؟ وهل يتغير شيء آخر؟
2. احذف `blue` من الخريطة. أي الموارد تحذفها الخطة؟
3. أضف إلى الوحدة متغيرًا اسمه `restart` قيمته الافتراضية `"no"`، واضبط `restart = "unless-stopped"` في استدعاء الوحدة. كم حاوية تتغير، وكيف؟

التالي: [العمل ضمن فريق](05-working-in-a-team.md).
