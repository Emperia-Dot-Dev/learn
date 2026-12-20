---
translationOf: 1eade9f8a2d7
title: صلاحيات الملفات في Linux
description: اقرأ صلاحيات rwx وغيّرها وافهمها دون تخمين الأرقام.
tags: Linux, سطر الأوامر, الأمان
---

# صلاحيات الملفات في Linux

## قراءة `ls -l`

```console
$ ls -l deploy.sh
-rwxr-x--- 1 amira devs 812 Mar  4 10:22 deploy.sh
```

| الجزء | المعنى |
| --- | --- |
| `-` | النوع: `-` ملف، `d` مجلد، `l` رابط |
| `rwx` | ما يُسمح به **للمالك** (`amira`) |
| `r-x` | ما يُسمح به **للمجموعة** (`devs`) |
| `---` | ما يُسمح به **لكل من عداهم** |

## ما يسمح به كل حرف

| | على ملف | على مجلد |
| --- | --- | --- |
| `r` = 4 | قراءة المحتوى | عرض الأسماء الموجودة فيه |
| `w` = 2 | تغيير المحتوى | إنشاء العناصر وإعادة تسميتها وحذفها |
| `x` = 1 | تشغيله كبرنامج | دخوله والوصول إلى ما فيه |

> [!NOTE]
> حذف ملف يحتاج إلى `w` على **المجلد**، لا على الملف.

## الأرقام حاصل جمع

اجمع القيم في كل مجموعة من ثلاثة أحرف: `rwx` = 4 + 2 + 1 = 7، و`r-x` = 4 + 1 = 5.

| الرقم | الأحرف | الاستخدام المعتاد |
| --- | --- | --- |
| `644` | `rw-r--r--` | الملفات العادية |
| `600` | `rw-------` | المفاتيح الخاصة والأسرار |
| `755` | `rwxr-xr-x` | البرامج والمجلدات العامة |
| `700` | `rwx------` | المجلدات الخاصة، مثل `~/.ssh` |

## تغيير الصلاحيات

```bash
chmod 644 notes.txt        # set exactly rw-r--r--
chmod u+x deploy.sh        # let the owner run it
chmod go-w shared.txt      # group and others can no longer write
chmod -R u=rwX,go=rX site/ # capital X: execute on directories only
```

## تغيير الملكية

```bash
sudo chown amira notes.txt         # new owner
sudo chown amira:devs notes.txt    # new owner and group
sudo chown -R www-data: /var/www   # recursive, with the owner's login group
```

## عندما تظل رسالة «Permission denied» تظهر

1. يعرض `id` من أنت وإلى أي مجموعات تنتمي.
2. يعرض `namei -l /full/path/to/file` صلاحيات كل مجلد على الطريق. وتحتاج إلى `x` على كل واحد منها.
3. لا يسري الانضمام إلى مجموعة جديدة إلا بعد تسجيل الدخول من جديد.

> [!WARNING]
> ليس `chmod -R 777` حلًا أبدًا. فهو يسمح لكل حساب على الجهاز بتغيير الملفات، ويخفي المشكلة الحقيقية.
