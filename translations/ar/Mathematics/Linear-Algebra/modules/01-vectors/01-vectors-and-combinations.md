---
translationOf: 16011bd8910a
title: المتجهات والتركيبات الخطية
---

# المتجهات والتركيبات الخطية

المتجه (vector) في المستوي زوج من الأعداد. اقرأه كأنه تعليمات: *تحرّك هذه المسافة إلى اليمين، ثم هذه المسافة إلى الأعلى*.

$$
\mathbf{v} = \begin{bmatrix} 3 \\ 2 \end{bmatrix}
$$

## عمليتان

**جمع** متجهين يعني اتباع التعليمات الأولى ثم الثانية. و**ضرب** المتجه في عدد يمدّده، أو يعكس اتجاهه عندما يكون العدد سالبًا.

$$
\begin{bmatrix} 3 \\ 2 \end{bmatrix} + \begin{bmatrix} 1 \\ -1 \end{bmatrix}
= \begin{bmatrix} 4 \\ 1 \end{bmatrix}
\qquad
2 \begin{bmatrix} 3 \\ 2 \end{bmatrix} = \begin{bmatrix} 6 \\ 4 \end{bmatrix}
$$

## التركيبات الخطية

استخدام العمليتين معًا يعطي **تركيبة خطية** (linear combination): $a\mathbf{u} + b\mathbf{v}$ حيث $a$ و$b$ عددان. ومجموعة كل ما يمكنك الوصول إليه بهذه الطريقة هي **الفضاء المولَّد** (span) من $\mathbf{u}$ و$\mathbf{v}$.

كل متجهين في المستوي إما أن يولّدا المستوي كله، وإما أن يقعا على مستقيم واحد فلا يولّدا إلا ذلك المستقيم. وفي الحالة الثانية نقول إنهما **مرتبطان خطيًا** (linearly dependent): أحدهما مضاعف للآخر ولا يضيف شيئًا جديدًا.

## مثال محلول

هل يمكن كتابة $\begin{bmatrix} 7 \\ 4 \end{bmatrix}$ كتركيبة من $\mathbf{u} = \begin{bmatrix} 1 \\ 1 \end{bmatrix}$ و$\mathbf{v} = \begin{bmatrix} 2 \\ 1 \end{bmatrix}$؟

نحتاج إلى $a + 2b = 7$ و$a + b = 4$. بطرح المعادلة الثانية من الأولى نجد $b = 3$، ومنها $a = 1$. إذن نعم:

$$
1 \begin{bmatrix} 1 \\ 1 \end{bmatrix} + 3 \begin{bmatrix} 2 \\ 1 \end{bmatrix} = \begin{bmatrix} 7 \\ 4 \end{bmatrix}
$$

> [!NOTE]
> البحث عن تركيبة خطية يؤدي دائمًا إلى نظام من المعادلات الخطية. و[حل هذه الأنظمة](../02-matrices/02-systems-of-equations.md) موضوع درس لاحق.
