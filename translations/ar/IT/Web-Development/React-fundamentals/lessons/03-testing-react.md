---
translationOf: 10ce397035be
title: اختبار مكوّنات React
description: اكتب اختبارات موثوقة للواجهة باستخدام Vitest وReact Testing Library واستعلامات تراعي إمكانية الوصول وuser-event.
duration: 35 دقيقة
---

## 1. فائدة اختبار الواجهة

قد تبقى الاختبارات التي تتحقق من الدوال المساعدة وحدها ناجحة بينما الشاشة معطلة: يظهر نص خاطئ، أو لا يفعل الزر شيئًا عند النقر عليه. أما اختبارات الواجهة فتتحقق مما **يراه** المستخدم فعلًا وما **يستطيع أن يفعله**، فتكشف الأعطال التي تصيب ما كان يعمل (regressions) قبل أن تصل إلى المستخدمين.

## 2. أدوات الاختبار

| الأداة | دورها |
|------|------|
| **Vitest** | مشغّل الاختبارات (test runner). يجد ملفات الاختبار ويشغّلها ويخبرك بنجاحها أو فشلها. ويقرأ ملف `vite.config.js` نفسه الذي يقرؤه تطبيقك. |
| **React Testing Library (RTL)** | تصيّر المكوّنات في الاختبارات، وتوفر استعلامات تحاكي الطريقة التي يجد بها المستخدمون العناصر. |
| **jsdom** | بيئة DOM في الذاكرة. لا يُفتح شيء على الشاشة، لذلك تعمل الاختبارات بسرعة. |
| **jest-dom** | دوال مطابقة (matchers) إضافية خاصة بـDOM، مثل `toBeInTheDocument()` و`toHaveValue()`. |
| **user-event** | تحاكي الكتابة والنقر والتفاعل بلوحة المفاتيح كما يفعلها مستخدم حقيقي. |

## 3. إعداد الأدوات

لا يتضمن مشروع Vite الجديد أيًا من هذه الأدوات. ثبّتها في المشروع `react-practice` الذي أنشأته في مقدمة الدورة:

```bash
npm install --save-dev vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

ثم أضف قسم `test` إلى `vite.config.js`:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.js",
  },
});
```

- **`environment: "jsdom"`** يعطي الاختبارات شجرة DOM تُصيَّر فيها المكوّنات.
- **`globals: true`** يتيح لـReact Testing Library أن تجد الدالة `afterEach` الخاصة بـVitest، فتزيل ما صيّره كل اختبار. ومن دونه تبقى عناصر الاختبار السابق في الاختبار التالي، ويجد استعلام مثل `getByRole("button")` عدة أزرار.
- **`setupFiles`** يشغّل ملفًا قبل الاختبارات.

أنشئ الملف `src/setupTests.js` وفيه سطر واحد، يضيف دوال المطابقة من jest-dom، مثل `toBeInTheDocument()`:

```js
import "@testing-library/jest-dom/vitest";
```

وأخيرًا، أضف `"test": "vitest"` إلى `scripts` في `package.json`. الآن يشغّل `npm test` كل ملف ينتهي اسمه بـ`.test.jsx`، ويعيد تشغيلها كلما حفظت ملفًا. اضغط `q` لإيقافه.

## 4. بنية الاختبار: التصيير، ثم البحث، ثم التحقق

خذ مثلًا مكوّنًا صغيرًا يبدّل بين تعديل لقب وعرضه:

```jsx
import { useState } from "react";

function Nickname() {
  const [nickname, setNickname] = useState("");
  const [isEditing, setIsEditing] = useState(true);

  return isEditing ? (
    <>
      <input value={nickname} onChange={(e) => setNickname(e.target.value)} />
      <button onClick={() => setIsEditing(false)}>Save</button>
    </>
  ) : (
    <>
      <p>{nickname}</p>
      <button onClick={() => setIsEditing(true)}>Edit</button>
    </>
  );
}

export default Nickname;
```

وهذا اختبار واجهته:

```jsx
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Nickname from "./Nickname";

describe("Nickname", () => {
  it("shows the saved nickname, then the input again on Edit", async () => {
    const user = userEvent.setup();
    render(<Nickname />);

    await user.type(screen.getByRole("textbox"), "Ali");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Ali")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("textbox")).toHaveValue("Ali");
  });
});
```

- **`describe` / `it`:** تجمعان الاختبارات المترابطة، وتسمّيان كل سيناريو.
- **`render`:** يركّب المكوّن في `jsdom`.
- **`screen`:** يوفر دوال استعلام للعثور على العناصر المعروضة.
- **`expect`:** يتحقق مما يجب أن يكون صحيحًا.
- **`async` / `await`:** تعيد تفاعلات المستخدم كائنات Promise، لذا انتظرها دائمًا بـ`await`.
- **تصيير جديد في كل اختبار:** مع `globals: true` تنظّف RTL شجرة DOM بعد كل اختبار، فيصيّر كل اختبار نسخة جديدة خاصة به.

## 5. الاستعلامات: العثور على العناصر

| الاستعلام | سلوكه | متى تستخدمه |
|-------|----------|------------|
| `getBy...` | يعيد عنصرًا واحدًا، و**يرمي خطأ إذا لم يجده** | للعناصر التي يجب أن تكون موجودة بالفعل |
| `queryBy...` | يعيد `null` إذا لم يجده | للتحقق من أن عنصرًا **غير موجود** |
| `findBy...` | يعيد Promise وينتظر ظهور العنصر | للواجهة غير المتزامنة، مثل بيانات تصل بعد طلب جلب |

> [!TIP]
> فضّل استعلامات `ByRole` مع اسم وصولي (accessible name)، مثل `getByRole("button", { name: "Save" })`. فهي تعكس الطريقة التي يتنقل بها في تطبيقك المبصرون ومستخدمو قارئات الشاشة على حد سواء، فتكشف مشكلات إمكانية الوصول تلقائيًا. واترك `getByTestId` حلًا أخيرًا.

**أين يحدث الفشل:** إذا غيّر أحدهم اسم الزر من `"Save"` إلى `"Submit"` والاختبار ما زال يستعلم بـ`getByRole("button", { name: "Save" })`، فسيفشل الاختبار في سطر الاستعلام نفسه، قبل أن يصل إلى `expect`.

## 6. دوال المطابقة الشائعة

| دالة المطابقة | متى تستخدمها |
|---------|------------|
| `toBeInTheDocument()` | للتحقق من وجود عنصر في DOM |
| `toHaveTextContent("Save")` | للتحقق من النص الظاهر داخل عنصر (مثل عنوان أو زر) |
| `toHaveValue("Ali")` | للتحقق من قيمة `input` أو `select` أو `textarea` |
| `.textContent` مع `toMatch(/regex/i)` | لمطابقة النص مع تعبير نمطي (تتجاهل `i` حالة الأحرف) |

## 7. محاكاة أحداث المستخدم

```jsx
const user = userEvent.setup();
await user.type(input, "Ali");
await user.click(button);
```

- استدعِ `userEvent.setup()` في بداية الاختبار، قبل التصيير.
- كل دالة من دوال `user.*` تعيد Promise، لذا اجعل دالة الاختبار `async`، وانتظر كل فعل بـ`await`.

## 8. اللقطات (snapshots)

يحفظ اختبار اللقطة شيفرة HTML الناتجة عن التصيير على القرص، ويقارن بها نتائج التصيير اللاحقة.

> [!WARNING]
> استخدم اللقطات باعتدال. فقد تنجح بينما كانت الواجهة معطلة أصلًا عند حفظ اللقطة (وهذه **نتيجة سلبية خاطئة**)، وقد تفشل بسبب تعديلات لا ضرر منها، مثل تغيير علامات الترقيم أو الوسوم (وهذه **نتيجة إيجابية خاطئة**)، وهذا يضعف ثقتك في مجموعة اختباراتك.

## 9. ملخص سريع

1. تتحقق اختبارات الواجهة مما يراه المستخدمون ويفعلونه، لا من تفاصيل التنفيذ الداخلية.
2. يتبع كل اختبار ثلاث خطوات: **التصيير**، ثم **البحث**، ثم **التحقق**.
3. فضّل `getByRole` مع اسم، واستخدم `queryBy` للتحقق من الغياب، و`findBy` للعناصر غير المتزامنة.
4. انتظر دائمًا تفاعلات `userEvent` بـ`await` داخل اختبار `async`.
5. قلّل اللقطات، وفضّل عليها عمليات تحقق محددة من السلوك.

## جرّب بنفسك

اكتب اختبار `it(...)` ثانيًا داخل `describe("Nickname", ...)` يتحقق من الحالة الأولى للمكوّن:

1. صيّر `<Nickname />`.
2. تحقق من أن الزر `"Save"` موجود في المستند.
3. استخدم `screen.queryByRole("button", { name: "Edit" })` مع `.not.toBeInTheDocument()` لتتأكد من أن الزر `"Edit"` لا يظهر إلى أن يحفظ المستخدم.

عندما تنتهي، تحقق مما تتذكره في [الاختبار](../quizzes/quiz.md).
