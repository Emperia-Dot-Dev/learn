---
translationOf: d26cc1babb91
title: الشيفرة والرياضيات والمخططات
---

# الشيفرة والرياضيات والمخططات

## الشيفرة

اكتب اسم اللغة بعد علامات backtick الافتتاحية لتظهر الشيفرة ملوّنة:

````markdown
```python
print("Hello")
```
````

```python
print("Hello")
```

أضف اسم الملف باستخدام `title`، وأشر إلى الأسطر بأرقامها بين قوسين متعرجين {}:

````markdown
```python title="greet.py" {2}
def greet(name):
    return f"Hello, {name}!"
```
````

```python title="greet.py" {2}
def greet(name):
    return f"Hello, {name}!"
```

لجلسات الطرفية التي تظهر فيها المخرجات، استخدم `console`. ينسخ القرّاء الأوامر، لذلك احذف علامة `$` من الكتل التي لا تحتوي إلا على أوامر.

```console
$ python greet.py
Hello, Amira!
```

## الرياضيات

اكتب LaTeX بين علامتي دولار مفردتين لوضع صيغة داخل النص، وبين علامتي دولار مزدوجتين، كل منهما في سطر مستقل، لعرض الصيغة وحدها.

```markdown
Euler's identity, $e^{i\pi} + 1 = 0$, follows from

$$
e^{ix} = \cos x + i \sin x
$$
```

متطابقة أويلر، $e^{i\pi} + 1 = 0$، تنتج من

$$
e^{ix} = \cos x + i \sin x
$$

استخدم `\$` لعلامة الدولار التي تعني المال لا غير: \$5.

> [!NOTE]
> ترسم KaTeX الصيغ، وهي تدعم معظم وضع الرياضيات في LaTeX. وتعرض [قائمة الدوال المدعومة](https://katex.org/docs/supported) ما هو متاح.

## المخططات

تتحول كتلة الشيفرة `mermaid` إلى مخطط. وتبقى النسخة النصية قابلة للتعديل، ويستطيع الجميع اقتراح تصحيح.

````markdown
```mermaid
flowchart LR
    Idea --> Draft --> Review --> Published
    Review -- changes requested --> Draft
```
````

```mermaid
flowchart LR
    Idea[فكرة] --> Draft[مسودة] --> Review[مراجعة] --> Published[منشور]
    Review -- طلب تعديلات --> Draft
```

تجد شرح مخططات الانسياب والتسلسل والحالات وغيرها في [توثيق Mermaid](https://mermaid.js.org/intro/).
