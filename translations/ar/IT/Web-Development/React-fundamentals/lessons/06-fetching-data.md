---
translationOf: 9339372e6d8a
title: جلب البيانات في React
description: حمّل بيانات API البعيدة باستخدام useEffect، وتعامل مع حالتي التحميل والخطأ، واستخرج خطافات مخصصة، وتجنب شلالات الطلبات.
duration: 45 دقيقة
---

## 1. نظرة شاملة

التطبيقات الحقيقية تحمّل بياناتها من خادم أو واجهة API، بدل الاعتماد على مصفوفات مكتوبة مباشرة في الشيفرة. وكما رأيت في الدرس 2 (التأثيرات الجانبية و`useEffect`)، فإن جلب البيانات **تأثير جانبي** (side effect)، لأنه يتواصل مع نظام خارج React.

تتبع معظم عمليات الجلب البسيطة في React النمط نفسه المكوّن من ثلاثة أجزاء:

1. **`useState`** لتخزين البيانات، ومتغير يدل على التحميل، وأي خطأ.
2. **`useEffect`** مع `[]` لإرسال الطلب مرة واحدة عند تركيب المكوّن.
3. **الإعادة الشرطية** (conditional returns) لعرض رسالة تحميل، أو رسالة خطأ، أو الواجهة بعد تحميل بياناتها.

## 2. الدالة `fetch` في JavaScript العادية

قبل أن نجمع `fetch` مع React، هذه طريقة عملها في JavaScript العادية:

```javascript
async function showSpeakers() {
  try {
    const response = await fetch("/api/speakers");
    const speakers = await response.json();
    console.log(speakers);
  } catch (err) {
    console.error("Failed to load speakers:", err);
  }
}

showSpeakers();
```

تعيد `fetch` كائن **Promise**، وعندما يكتمل يعطيك كائن `Response`. واستدعاء `response.json()` يحلّل جسم الاستجابة المكتوب بصيغة JSON إلى كائنات أو مصفوفات JavaScript.

## 3. الجلب داخل مكوّن React

ضع الطلب داخل `useEffect`، وخزّن النتيجة المحلَّلة في الحالة:

```jsx
import { useEffect, useState } from "react";

export function SpeakerList() {
  const [speakers, setSpeakers] = useState([]);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        console.error(err);
      }
    }

    loadSpeakers();
  }, []);

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

قاعدتان يجب أن تتذكرهما:
- استدعاء `fetch` مباشرة في جسم المكوّن يرسل طلبًا جديدًا عند كل تصيير، ثم يسبب `setSpeakers` تصييرًا آخر، فتدخل في حلقة طلبات لا تنتهي. أما `[]` فترسل الطلب مرة واحدة عند التركيب.
- عرّف الدالة `async` دائمًا *داخل* `useEffect`، ولا تجعلها هي نفسها الدالة التي تمرّرها إلى `useEffect`.

## 4. التعامل مع الأخطاء

تتعطل الخوادم، وينقطع الاتصال، وتعيد العناوين `404` أو `500`. احفظ رسائل الخطأ في الحالة، حتى يحصل المستخدم على رسالة واضحة بدل قائمة فارغة:

```jsx
import { useEffect, useState } from "react";

export function SpeakerList() {
  const [speakers, setSpeakers] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadSpeakers();
  }, []);

  if (error) {
    return <p role="alert">Could not load speakers: {error}</p>;
  }

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

> [!WARNING]
> لا يُرفض كائن Promise الذي تعيده `fetch` إلا عند أعطال الشبكة (مثل انقطاع الاتصال بالإنترنت). أما استجابات HTTP ذات الرمز `404` أو `500` فتكتمل كالمعتاد، لذا تحقق دائمًا بـ`if (!response.ok)` (الذي يلتقط أي رمز حالة خارج `200–299`)، وارمِ الخطأ بنفسك.

## 5. إضافة حالة التحميل

أثناء تنفيذ الطلب، اعرض رسالة تحميل بدل قائمة فارغة. ابدأ `loading` بالقيمة `true`، واجعلها `false` داخل `finally`، حتى يتوقف التحميل في حالتي النجاح والفشل:

```jsx
import { useEffect, useState } from "react";

export function SpeakerList() {
  const [speakers, setSpeakers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSpeakers();
  }, []);

  if (loading) return <p>Loading speakers...</p>;
  if (error) return <p role="alert">Could not load speakers: {error}</p>;

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

تحقق من `loading` أولًا، ثم من `error`، وأخيرًا اعرض الواجهة بالبيانات المحمّلة.

> [!TIP]
> إذا غادر المستخدم الصفحة قبل أن ينتهي طلب بطيء، يمكنك إلغاء الطلب بطريقة نظيفة: أنشئ `AbortController`، ومرّر `{ signal: controller.signal }` إلى `fetch`، واستدعِ `controller.abort()` داخل دالة التنظيف في `useEffect`.

## 6. استخراج خطاف مخصص

نقل الحالة والتأثير إلى **خطاف مخصص** (custom hook) يُبقي المكوّنات قصيرة، ويتيح لعدة مكوّنات أن تعيد استخدام منطق الجلب نفسه:

- الخطاف المخصص دالة عادية تستدعي خطافات (hooks) React المدمجة (`useState`، `useEffect`، وغيرها).
- يجب أن **يبدأ اسمه بـ`use`** يليها حرف كبير (مثل `useSpeakers`)، حتى يستطيع React وESLint تطبيق قواعد الخطافات (Rules of Hooks).

```jsx
import { useEffect, useState } from "react";

function useSpeakers() {
  const [speakers, setSpeakers] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSpeakers() {
      try {
        const response = await fetch("/api/speakers");
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        setSpeakers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSpeakers();
  }, []);

  return { speakers, error, loading };
}

export function SpeakerList() {
  const { speakers, error, loading } = useSpeakers();

  if (loading) return <p>Loading speakers...</p>;
  if (error) return <p role="alert">Could not load speakers: {error}</p>;

  return (
    <section>
      <h1>Speakers</h1>
      <ul>
        {speakers.map((speaker) => (
          <li key={speaker.id}>
            {speaker.name} — {speaker.topic}
          </li>
        ))}
      </ul>
    </section>
  );
}
```

## 7. تجنب شلالات الطلبات

لنفترض أن `EventPage` يجلب تفاصيل الفعالية أولًا، ولا يعرض ابنه `<SessionList />` إلا بعد وصولها. فإذا بدأ `<SessionList />` بعد ذلك جلب الجلسات في `useEffect` الخاص به، فعلى الطلب الثاني أن ينتظر انتهاء الأول. هذه السلسلة المتتابعة هي **شلال الطلبات** (request waterfall)، وهي تبطئ الصفحة.

```mermaid
flowchart TD
  subgraph Waterfall [شلال - طلبات متتابعة وبطيئة]
    W1[تصيير EventPage] --> W2[جلب الفعالية] --> W3[وصول الفعالية] --> W4[تصيير SessionList] --> W5[جلب الجلسات] --> W6[وصول الجلسات]
  end

  subgraph Parallel [بعد رفع الطلبات - متوازية وأسرع]
    P1[تصيير EventPage] --> P2[جلب الفعالية]
    P1 --> P3[جلب الجلسات]
    P2 --> P4[تصيير EventPage وSessionList]
    P3 --> P4
  end
```

*المخطط نصًا:* في الشلال، ينتظر `EventPage` تفاصيل الفعالية قبل أن يركّب `SessionList`، الذي يجلب الجلسات بعد ذلك. أما رفع الطلبين إلى `EventPage` فيبدؤهما في الوقت نفسه، ثم يمرّر `sessions` إلى الابن كخاصية.

> [!TIP]
> ارفع الطلبات المستقلة إلى المكوّن الأب المشترك، حتى تعمل بالتوازي باستخدام `Promise.all`، ثم مرّر النتائج إلى الأبناء كخصائص.

```jsx
import { useEffect, useState } from "react";
import { SessionList } from "./SessionList";

export function EventPage({ eventId }) {
  const [eventData, setEventData] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadPage() {
      try {
        const [eventRes, sessionsRes] = await Promise.all([
          fetch(`/api/events/${eventId}`), fetch(`/api/events/${eventId}/sessions`),
        ]);

        if (!eventRes.ok || !sessionsRes.ok) {
          throw new Error("Could not load event data");
        }

        const [eventJson, sessionsJson] = await Promise.all([
          eventRes.json(),
          sessionsRes.json(),
        ]);

        if (active) {
          setEventData(eventJson);
          setSessions(sessionsJson);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      }
    }

    loadPage();
    return () => {
      active = false;
    };
  }, [eventId]);

  if (error) return <p role="alert">{error}</p>;
  if (!eventData) return <p>Loading event...</p>;

  return (
    <main>
      <h1>{eventData.title}</h1>
      <SessionList sessions={sessions} />
    </main>
  );
}
```

## 8. مكتبات جلب البيانات

عندما يكبر تطبيقك، تتولى مكتبات مثل **TanStack Query** و**SWR** تلقائيًا التخزين المؤقت (cache)، وإعادة المحاولة، وإزالة الطلبات المكررة، والتحديث في الخلفية. وتعلّم `fetch` + `useEffect` وحدهما أولًا يسهّل عليك كثيرًا فهم ما تفعله هذه الأدوات في الخفاء.

## 9. ورقة مرجعية

| الحاجة | النمط |
|------|---------|
| تخزين البيانات المجلوبة | `useState([])` أو `useState(null)` |
| إرسال طلب مرة واحدة عند التركيب | `useEffect(() => { ... }, [])` |
| التقاط أخطاء HTTP من نوع 4xx و5xx | `if (!response.ok) throw new Error(...)` |
| حفظ رسائل الفشل لعرضها | `catch (err) { setError(err.message); }` |
| إيقاف التحميل عند النجاح أو الفشل | `finally { setLoading(false); }` |
| عرض الواجهة المناسبة | `if (loading) ...`، ثم `if (error) ...`، ثم البيانات |
| إعادة استخدام منطق الجلب | استخراج خطاف مخصص اسمه `useSomething` |
| تجنب شلالات الطلبات | تشغيل الطلبات المستقلة بالتوازي في الأب باستخدام `Promise.all` |

**أخطاء شائعة:**
- استدعاء `fetch` خارج `useEffect`، أو حذف `[]`، فتنشأ حلقة طلبات لا تنتهي.
- جعل الدالة الممرَّرة إلى `useEffect` نفسها `async`، بدل تعريف دالة `async` داخلها.
- إغفال التحقق بـ`if (!response.ok)`، فتنتهي استجابة HTTP ذات الرمز `404` أو `500` بخطأ محيّر في تحليل JSON، أو تُخزَّن كأنها بيانات.
- تسمية خطاف مخصص دون البادئة `use`.

## جرّب بنفسك

عمّم `useSpeakers` ليصبح خطافًا مخصصًا قابلًا لإعادة الاستخدام اسمه `useFetch(url)`:

1. اقبل `url` كمعامل، وأعِد `{ data, error, loading }`.
2. أضف `url` إلى مصفوفة اعتماديات `useEffect`، وأعِد `loading` إلى `true` و`error` إلى `null` كلما تغير `url`.
3. استدعِ `useFetch("/api/speakers")` داخل `SpeakerList`، وتحقق من أن حالات التحميل والخطأ والنجاح كلها تعمل كما يجب.

عندما تنتهي، تحقق مما تعلمته في [الاختبار النهائي](../quizzes/final-quiz.md).

التالي: [لمزيد من القراءة](../resources.md).
