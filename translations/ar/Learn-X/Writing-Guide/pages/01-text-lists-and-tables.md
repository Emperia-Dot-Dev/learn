---
translationOf: f24cb5e49cf3
title: النص والقوائم والجداول
---

# النص والقوائم والجداول

## الفقرات والتشديد

اترك سطرًا فارغًا بين الفقرات. استخدم `**bold**` لإبراز **المصطلحات المهمة**، و`*italics*` من أجل *التشديد*. وضع الأوامر وأسماء الملفات والشيفرة بين علامتي backtick: يتحول `` `docker ps` `` إلى `docker ps`.

## العناوين

استخدم `##` للأقسام و`###` لأجزاء القسم. ومنها يتكوّن جدول المحتويات بجانب النص. أما علامة `#` المفردة في أول الملف فهي عنوان الصفحة.

```markdown
# Page title

## A section

### A part of that section
```

## القوائم

```markdown
- A point
- Another point
  - A detail, indented by two spaces

1. First step
2. Second step

- [x] Done
- [ ] Still to do
```

- نقطة
- نقطة أخرى
  - تفصيل، مزاح بمسافتين

1. الخطوة الأولى
2. الخطوة الثانية

- [x] تم
- [ ] لم يتم بعد

## الجداول

```markdown
| Fruit | Price |
| --- | ---: |
| Apple | 1.20 |
| Fig | 0.80 |
```

| الفاكهة | السعر |
| --- | ---: |
| تفاح | 1.20 |
| تين | 0.80 |

النقطتان على يمين الشرطات تحاذيان العمود إلى اليمين. ولا يلزم أن تكون الأعمدة متراصفة في ملفك.

## مربعات التنبيه

استخدمها لما يجب ألا يفوت القارئ. وإذا زادت على اثنين في الصفحة فقدت أثرها.

```markdown
> [!TIP]
> Something that makes life easier.
```

> [!NOTE]
> معلومة إضافية تفيد حتى من يقرأ سريعًا.

> [!TIP]
> شيء يسهّل العمل.

> [!IMPORTANT]
> أمر ضروري لكي تنجح الخطوات.

> [!WARNING]
> أمر يسهل الخطأ فيه، ونتائجه مزعجة.

> [!CAUTION]
> أمر قد يتلف البيانات أو يسبب ضررًا.

## الاقتباسات والحواشي

```markdown
> Programs must be written for people to read.

A claim that needs a source.[^sicp]

[^sicp]: Abelson and Sussman, *Structure and Interpretation of Computer Programs*.
```

> يجب أن تُكتب البرامج ليقرأها الناس.

قول يحتاج إلى مصدر.[^sicp]

[^sicp]: Abelson وSussman، *Structure and Interpretation of Computer Programs*.

## إخفاء الحل

```markdown
<details>
<summary>Solution</summary>

Any Markdown works here.

</details>
```

<details>
<summary>الحل</summary>

يمكنك استخدام أي عنصر من Markdown هنا. أبقِ الأسطر الفارغة حوله.

</details>
