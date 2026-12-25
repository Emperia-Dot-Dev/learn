---
translationOf: f4ba55b6b6ff
title: البنية التحتية كشيفرة
description: لماذا تصف البنية التحتية في ملفات، وكيف يحوّلها Terraform إلى موارد حقيقية.
---

# البنية التحتية كشيفرة

تعني **البنية التحتية كشيفرة** (infrastructure as code) أن تصف الخوادم والشبكات وقواعد البيانات وغيرها في ملفات نصية، وتترك لأداة مهمة إنشائها. تعيش هذه الملفات في Git، فيصبح كل تغيير إيداعًا (commit): يمكن مراجعته قبل أن يحدث، ويستطيع أي شخص أن يعرف لاحقًا من أجراه ولماذا.

## الأسلوب الأمري والأسلوب التصريحي

السكربت **الأمري** (imperative) يسرد خطوات. وهذا السكربت ينجح مرة واحدة:

```bash
docker run --detach --name web --publish 8080:80 nginx:1.30-alpine
```

وفي المرة الثانية يفشل، لأن الحاوية موجودة أصلًا:

```text
docker: Error response from daemon: Conflict. The container name "/web" is already in use by container "bf3c9f94145c...". You have to remove (or rename) that container to be able to reuse that name.
```

لكي يكون تشغيل السكربت مرة أخرى آمنًا، عليه أن يتحقق من كل شيء بنفسه: هل الحاوية موجودة؟ وهل هي بالإصدار الصحيح، وعلى المنفذ الصحيح؟ إذا كنت قد نفّذت الأمر، فاحذف الحاوية بالأمر `docker rm --force web`.

أما الأداة **التصريحية** (declarative) فتعمل بالعكس. تصف أنت النتيجة التي تريدها، فتقارنها الأداة بما هو موجود وتستنتج الخطوات بنفسها. وTerraform أداة تصريحية، لذا فتشغيله مرتين آمن: في المرة الثانية لا يبقى شيء ليفعله.

## Terraform ومزوّدوه

يقرأ Terraform الملفات التي تنتهي بـ`.tf`، وهي مكتوبة بلغة اسمها HCL. ولا يعرف وحده شيئًا عن Docker أو عن أي سحابة. فهذا عمل **المزوّدين** (providers): إضافات (plugins) تحوّل شيفرتك إلى استدعاءات لواجهة API. هناك مزوّدون لـAWS وAzure وGoogle Cloud وKubernetes وGitHub وآلاف غيرها. تستخدم هذه الدورة مزوّد Docker، فيعمل كل شيء على جهازك. أما على السحابة فللموارد أسماء أخرى، لكن سير العمل (workflow) هو نفسه. وقد تصادف أيضًا OpenTofu، وهو نسخة متفرعة (fork) مفتوحة المصدر من Terraform: يقبل الشيفرة نفسها، وتكتب فيه `tofu` حيث تكتب هذه الدورة `terraform`.

ثبّت Terraform باتباع تعليمات نظامك في [صفحة التثبيت الرسمية](https://developer.hashicorp.com/terraform/install)، ثم تحقق من أنه يستجيب:

```console
$ terraform version
Terraform v1.17.3
on linux_amd64
```

## أول إعداد

أنشئ مجلدًا فارغًا اسمه `hello-terraform`، وأنشئ فيه ملفًا اسمه `main.tf`:

```terraform title="main.tf"
terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 4.7"
    }
  }
}

provider "docker" {}

resource "docker_image" "nginx" {
  name = "nginx:1.30-alpine"
}

resource "docker_container" "web" {
  name  = "tf-web"
  image = docker_image.nginx.image_id

  ports {
    internal = 80
    external = 8080
  }
}
```

- تسرد الكتلة (block) `terraform` المزوّدين الذين تحتاج إليهم هذه الشيفرة. يقبل `~> 4.7` الإصدار 4.7 وأي إصدار 4.x لاحق، لكنه لا يقبل 5.0، فقد يغيّر ذلك الإصدار سلوك الشيفرة.
- تضبط الكتلة `provider` أحد المزوّدين. وإذا تُركت فارغة، فإنها تتصل بـDocker على جهازك. وإذا كان Docker يعمل في سياق (context) آخر (يعرض لك `docker context ls` أي سياق)، فاضبط متغير البيئة `DOCKER_CONTEXT` على اسمه.
- تصف كل كتلة `resource` شيئًا واحدًا يجب أن يكون موجودًا: صورة، وحاوية تعمل منها.

## سير العمل

```mermaid
flowchart LR
    Init["terraform init"] --> Plan["terraform plan"] --> Apply["terraform apply"]
    Apply -- "تعديل الشيفرة" --> Plan
    Apply --> Destroy["terraform destroy"]
```

الأمر **`terraform init`** يجهّز المجلد. فهو ينزّل المزوّدين إلى مجلد مخفي اسمه `.terraform`، وهنا ينزّل `kreuzwerker/docker v4.7.0`، وينتهي بالرسالة `Terraform has been successfully initialized!`

أما **`terraform plan`** فيعرض ما سيتغير، ولا يغيّر شيئًا. يسرد المورديْن كليهما، وهذه هي الصورة. تعني `+` *إنشاء*، وبعض القيم، مثل معرّف (ID) الصورة، لا تُعرف إلا بعد أن يصبح الشيء موجودًا:

```text
  # docker_image.nginx will be created
  + resource "docker_image" "nginx" {
      + id          = (known after apply)
      + image_id    = (known after apply)
      + name        = "nginx:1.30-alpine"
      + repo_digest = (known after apply)
    }

Plan: 2 to add, 0 to change, 0 to destroy.
```

ويعرض **`terraform apply`** الخطة مرة أخرى، وينتظر حتى تكتب `yes`:

```text
docker_image.nginx: Creating...
docker_image.nginx: Creation complete after 54s [id=sha256:83cc137be609...nginx:1.30-alpine]
docker_container.web: Creating...
docker_container.web: Creation complete after 5s [id=f2f4b531be5d...]

Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
```

افتح <http://localhost:8080> لترى صفحة الترحيب الخاصة بخادم nginx. ثم نفّذ `terraform apply` مرة أخرى. فحيث فشل السكربت، يقول Terraform: `No changes. Your infrastructure matches the configuration.`

وأخيرًا، يحذف **`terraform destroy`** كل ما أنشأه الإعداد. وهو يعرض أولًا خطة تسبق فيها العلامة `-` كل مورد، ثم يطلب منك `yes`.

## جرّب بنفسك

1. نفّذ `terraform apply`، ثم `docker ps`. من أين يأتي اسم الحاوية ومنفذها؟
2. احذف الحاوية من وراء ظهر Terraform بالأمر `docker rm --force tf-web`، ثم نفّذ `terraform plan`. ماذا يريد Terraform أن يفعل؟
3. نفّذ `terraform destroy`، ثم `docker ps --all` و`docker images nginx`. ما الذي بقي؟

التالي: [الموارد والمزوّدون والحالة](02-resources-providers-and-state.md).
