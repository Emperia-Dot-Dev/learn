---
translationOf: c31b59448c4a
title: المكوّنات وJSX والحالة
description: اكتب مكوّنات قابلة لإعادة الاستخدام باستخدام JSX، واعرض قوائم ديناميكية، وأدِر الحالة المحلية، وارفع الحالة المشتركة إلى المكوّن الأب.
duration: 30 دقيقة
---

## ما هو JSX؟

يتيح لك JSX أن تكتب ترميزًا يشبه HTML مباشرة داخل ملفات JavaScript. وفي الخفاء، تتحول الوسوم مثل `<button>` أو `<h2>` إلى استدعاءات عادية لدوال JavaScript، تخبر React بما يجب أن يعرضه على الشاشة.

باستخدام JSX تصف واجهتك، وتضع قيم JavaScript داخل أقواس معقوفة (`{}`)، وتجمع المكوّنات الصغيرة في صفحات أكبر.

## بناء مكوّنات بسيطة

المكوّن (component) في React دالة JavaScript يبدأ اسمها بحرف كبير، وتعيد JSX.

### 1. مكوّن مستقل

`JoinButton` أبسط أنواع المكوّنات، فهو دالة تعيد زرًا:

```jsx
function JoinButton() {
  return <button type="button">Join Event</button>;
}
```

### 2. تداخل المكوّنات

يمكنك أن تضع المكوّنات داخل مكوّنات أخرى، تمامًا كوسوم HTML العادية:

```jsx
function EventHeader() {
  return (
    <header>
      <h1>React Meetup</h1>
      <JoinButton/>
    </header>
  );
}
```

### 3. إعادة عنصر جذري واحد

يجب أن يعيد كل مكوّن عنصرًا واحدًا في المستوى الأعلى. وإذا لم ترد عنصر `<div>` إضافيًا يغلّف العناصر في DOM، فضع العناصر المتجاورة داخل **Fragment** (`<>...</>`):

```jsx
function EventInfo() {
  return (
    <>
      <h2>Saturday Schedule</h2>
      <p>Doors open at 10:00 AM.</p>
    </>
  );
}
```

### 4. إدراج بيانات ديناميكية

استخدم الأقواس المعقوفة (`{}`) لإدراج متغيرات JavaScript في النص أو في سمات العناصر:

```jsx
function SpeakerCard({ speaker }) {
  return (
    <article>
      <h2>{speaker.name}</h2>
      <img src={speaker.photoUrl} alt={speaker.name} />
    </article>
  );
}
```

### 5. التصيير الشرطي (conditional rendering)

ولأن JSX هو JavaScript في النهاية، تستطيع أن تقرر ما تعرضه باستخدام العامل الثلاثي (`? :`) أو العامل المنطقي AND (`&&`):

```jsx
function TicketArea({ isRegistered }) {
  return isRegistered ? <EventPass/> : <SignupForm/>;
}
```

### 6. تصيير القوائم مع المفاتيح

حوّل مصفوفة (array) من البيانات إلى عناصر JSX باستخدام `.map()`. وأعطِ كل عنصر خاصية (prop) فريدة اسمها `key`، حتى يتتبع React التغييرات بدقة:

```jsx
function TopicList({ topics }) {
  const items = topics.map((topic) => (
    <li key={topic.id}>{topic.name}</li>
  ));

  return <ul>{items}</ul>;
}
```

> [!TIP]
> استخدم معرّفًا ثابتًا من بياناتك (مثل `topic.id`) قيمةً لـ`key`. وتجنب استخدام ترتيب العنصر في المصفوفة (index) إذا كان من الممكن إضافة عناصر أو حذفها أو تغيير ترتيبها.

## إدارة الحالة باستخدام `useState`

تنقل الخصائص (props) البيانات *إلى* المكوّن من المكوّن الأب. أما **الحالة** (state) فذاكرة يملكها المكوّن نفسه، وتبقى بعد كل إعادة تصيير (re-render). ويعيد استدعاء `useState(initialValue)` شيئين: القيمة الحالية، ودالة تعيين (setter) لتحديثها.

```jsx
import { useState } from "react";

function ApplauseButton() {
  const [claps, setClaps] = useState(0);

  return (
    <button type="button" onClick={() => setClaps(claps + 1)}>
      Claps: {claps}
    </button>
  );
}
```

إذا وضعت مكوّنين `<ApplauseButton />` في الصفحة، فسيتتبع كل منهما عدد `claps` الخاص به على حدة.

> [!WARNING]
> لا تعدّل الحالة مباشرة أبدًا (مثل `claps = claps + 1` أو `topics.push(newTopic)`). استدعِ دائمًا دالة التعيين (`setClaps`، `setTopics`) بقيمة جديدة، حتى يعرف React أن عليه إعادة التصيير.

## رفع الحالة (lifting state up)

عندما يحتاج مكوّنان شقيقان إلى عرض البيانات المتغيرة نفسها، انقل الحالة إلى أقرب مكوّن أب مشترك بينهما، ثم مرّر إليهما القيمة ومعالج الحدث كخصائص:

```jsx
import { useState } from "react";

function EventFeedback() {
  const [likes, setLikes] = useState(0);

  function handleLike() {
    setLikes(likes + 1);
  }

  return (
    <section>
      <LikeButton likes={likes} onLike={handleLike} />
      <LikeButton likes={likes} onLike={handleLike} />
    </section>
  );
}

function LikeButton({ likes, onLike }) {
  return (
    <button type="button" onClick={onLike}>
      Helpful ({likes})
    </button>
  );
}
```

ولأن الزرين يتشاركان الحالة نفسها في `EventFeedback`، فالنقر على أي منهما يحدّث الاثنين معًا.

## الحقول المتحكَّم فيها

في React، تكون حقول النماذج عادةً **متحكَّمًا فيها** (controlled): تحمل الحالة النص الحالي، ويحدّث `onChange` هذه الحالة مع كل ضغطة مفتاح.

```jsx
import { useState } from "react";

function BadgeInput() {
  const [badgeName, setBadgeName] = useState("");

  return (
    <>
      <input
        value={badgeName}
        onChange={(e) => setBadgeName(e.target.value)}
        placeholder="Type your badge name"
      />
      <p>Badge preview: {badgeName || "Guest"}</p>
    </>
  );
}
```

ولأن React يتحكم في `badgeName`، تستطيع أن تتحقق من الحقل أو تنسّقه أو تفرّغه مباشرة من الحالة.

## ملخص سريع

1. المكوّنات دوال تبدأ أسماؤها بحرف كبير، وتعيد عنصر JSX جذريًا واحدًا (أو Fragment).
2. استخدم `{}` لتعبيرات JavaScript، و`.map()` مع `key` فريد للقوائم.
3. استخدم `useState` للقيم التي تتغير مع الوقت، ولا تحدّثها إلا عبر دالة التعيين.
4. ارفع الحالة إلى مكوّن أب مشترك عندما تحتاج عدة مكوّنات إلى البقاء متوافقة.
5. اربط حقول النماذج بالحالة عبر `value` و`onChange`، ليبقى React المرجع الوحيد لقيمة الحقل.

## جرّب بنفسك

وسّع مثال `EventFeedback` السابق:

1. أضف داخل `EventFeedback` زر **Reset** يعيد `likes` إلى `0`.
2. أضف حقلًا متحكَّمًا فيه `<input type="number">` يختار به المستخدم مقدار الزيادة (مثل `1` أو `2` أو `5`)، ثم أضف `Number(step)` إلى `likes` عند كل نقرة.
