---
translationOf: 6b6ea6b6361d
title: الطول والزاوية والضرب النقطي
---

# الطول والزاوية والضرب النقطي

**الضرب النقطي** (dot product) يضرب المركبات المتقابلة ويجمع النواتج:

$$
\mathbf{u} \cdot \mathbf{v} = u_1 v_1 + u_2 v_2 + \dots + u_n v_n
$$

يأخذ متجهين ويعيد عددًا واحدًا، وهذا العدد يعرف شيئًا عن الهندسة.

## الطول

حسب مبرهنة فيثاغورس، طول المتجه هو الجذر التربيعي لناتج ضربه النقطي في نفسه:

$$
\lVert \mathbf{v} \rVert = \sqrt{\mathbf{v} \cdot \mathbf{v}}
$$

عندما $\mathbf{v} = (3, 4)$ نحصل على $\sqrt{9 + 16} = 5$.

## الزاوية

إذا كانت $\theta$ هي الزاوية بين متجهين، فإن

$$
\mathbf{u} \cdot \mathbf{v} = \lVert \mathbf{u} \rVert \, \lVert \mathbf{v} \rVert \cos\theta
$$

الإشارة وحدها تخبرنا بالكثير:

| $\mathbf{u} \cdot \mathbf{v}$ | الزاوية | المتجهان |
| --- | --- | --- |
| موجب | أقل من 90 درجة | يشيران إلى الجهة نفسها تقريبًا |
| صفر | 90 درجة بالضبط | **متعامدان** (orthogonal) |
| سالب | أكثر من 90 درجة | يشيران إلى جهتين متباعدتين |

## في الشيفرة

```python
import math

def dot(u, v):
    return sum(a * b for a, b in zip(u, v, strict=True))

def angle(u, v):
    cosine = dot(u, v) / math.sqrt(dot(u, u) * dot(v, v))
    return math.degrees(math.acos(max(-1.0, min(1.0, cosine))))

print(round(angle([1, 0], [1, 1]), 6))  # 45.0
```

تحمي `max` و`min` من أخطاء التقريب: إذا كانت قيمة جيب التمام المحسوبة 1.0000000000000002، فستفشل `acos`.

> [!TIP]
> تقارن محركات البحث وأنظمة التوصية بين المستندات بتحويلها إلى متجهات طويلة والنظر إلى جيب التمام هذا. ويسمى ذلك *تشابه جيب التمام* (cosine similarity).
