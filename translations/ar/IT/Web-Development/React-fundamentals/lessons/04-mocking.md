---
translationOf: 52a5d1dcc89d
title: البدائل الوهمية لدوال رد النداء والمكوّنات
description: اعزل اختبارات المكوّنات بالتجسس على دوال رد النداء التي تصلها كخصائص باستخدام vi.fn()، وبوضع بدائل مبسطة مكان المكوّنات الأبناء باستخدام vi.mock().
duration: 35 دقيقة
---

## 1. ما المقصود بالبدائل الوهمية؟

عندما تختبر مكوّن React، تريد أن تتحقق من **سلوك واحد** دون الاعتماد على بقية التطبيق. واستخدام **البدائل الوهمية** (mocking) يعني أن تضع مكان إحدى الاعتماديات الحقيقية، مثل دالة رد نداء (callback) من المكوّن الأب أو مكوّن ابن ثقيل، بديلًا بسيطًا يتحكم فيه اختبارك.

هناك نوعان شائعان من البدائل الوهمية (mocks):

- **بديل لدالة رد نداء (`vi.fn()`):** يتلقى زر الدالة `onConfirm` من المكوّن الأب. ولا يهم الاختبارَ إن كان الأب يحفظ البيانات في خادم أو يغلق نافذة منبثقة، بل يهمه فقط أن النقر على الزر **يستدعي `onConfirm` في الوقت المناسب**.
- **بديل لمكوّن ابن (`vi.mock()`):** إذا كان المكوّن يعرض عنصرًا ابنًا معقدًا (مثل رسم بياني أو خريطة مقاعد تتحدث مباشرة)، فوضع بديل بسيط مكانه يتيح لك اختبار الأب بمعزل عنه وبوضوح.

> [!NOTE]
> لا تستخدم `vi.mock()` إلا عندما يعرقل المكوّن الابن الاختبار فعلًا. ففي المكوّنات الصغيرة البسيطة، يمنحك تصيير الأب والابن الحقيقيين معًا ثقة أكبر.

## 2. اختبار دالة رد نداء باستخدام `vi.fn()`

هذا زر لتأكيد الحضور (RSVP) في صفحة فعالية. ليست له حالة خاصة به، فهو يستدعي `onConfirm` فقط عند النقر عليه:

```jsx
// RsvpButton.jsx
export function RsvpButton({ onConfirm }) {
  return (
    <button type="button" onClick={onConfirm}>
      Confirm RSVP
    </button>
  );
}
```

تنشئ `vi.fn()` في Vitest **دالة تجسس** (spy) لا تفعل شيئًا افتراضيًا، لكنها تسجّل كل استدعاء لها:

```jsx
// RsvpButton.test.jsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RsvpButton } from "./RsvpButton";

describe("RsvpButton", () => {
  it("renders a button labeled 'Confirm RSVP'", () => {
    // Pass an empty function because this test only checks the rendered button
    render(<RsvpButton onConfirm={() => {}} />);

    const button = screen.getByRole("button", { name: "Confirm RSVP" });
    expect(button).toBeInTheDocument();
  });

  it("calls onConfirm once when clicked", async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();

    render(<RsvpButton onConfirm={onConfirm} />);

    const button = screen.getByRole("button", { name: "Confirm RSVP" });
    await user.click(button);

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("does not call onConfirm before being clicked", () => {
    const onConfirm = vi.fn();

    render(<RsvpButton onConfirm={onConfirm} />);

    expect(onConfirm).not.toHaveBeenCalled();
  });
});
```

**ما تتحقق منه هذه الاختبارات الثلاثة:**
1. **التصيير:** يظهر الزر بالاسم الوصولي المتوقع.
2. **السلوك:** النقر يستدعي `onConfirm` مرة واحدة.
3. **لا استدعاءات عن طريق الخطأ:** تركيب الزر وحده لا يستدعي `onConfirm` (وهذا يكشف أخطاء مثل كتابة `onClick={onConfirm()}` سهوًا).

> [!TIP]
> فضّل `toHaveBeenCalledTimes(1)` على `toHaveBeenCalled()`. فـ`toHaveBeenCalled()` ينجح مع *أي* عدد من الاستدعاءات، من 1 فما فوق، لذا لن يلاحظ خطأً يستدعي `onConfirm` مرتين في نقرة واحدة.

### أفضل الممارسات في الإعداد

- **أنشئ `vi.fn()` جديدة داخل كل اختبار**، حتى لا تنتقل أعداد الاستدعاءات من اختبار إلى آخر أبدًا.
- **استدعِ `userEvent.setup()` قبل `render(...)`.**
- **أبقِ `render` و`userEvent` داخل كل اختبار** (أو في دالة مساعدة صغيرة تُستدعى داخل كل اختبار)، لا داخل `beforeEach`.

## 3. بديل وهمي لمكوّن ابن باستخدام `vi.mock()`

لنفترض أن `EventSummary` يعرض عنوانًا، ويمرّر `seatsLeft` إلى مكوّن معقد اسمه `SeatCounter`:

```jsx
// EventSummary.jsx
import SeatCounter from "./SeatCounter";

export function EventSummary({ title, seatsLeft }) {
  return (
    <section>
      <h1>{title}</h1>
      <SeatCounter seatsLeft={seatsLeft} />
    </section>
  );
}
```

يمكنك أن تضع مكان `./SeatCounter` بديلًا صغيرًا، فلا يتحقق الاختبار إلا من أن `EventSummary` يعرض عنوانه ويمرّر القيمة الصحيحة في الخاصية `seatsLeft`:

```jsx
// EventSummary.test.jsx
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { EventSummary } from "./EventSummary";

// Replace the default export with a minimal stand-in component
vi.mock("./SeatCounter", () => ({
  default: ({ seatsLeft }) => (
    <div data-testid="mock-seats">{seatsLeft} seats remaining</div>
  ),
}));

describe("EventSummary", () => {
  it("renders the event title and passes seatsLeft to SeatCounter", () => {
    render(<EventSummary title="React Meetup" seatsLeft={12} />);

    expect(
      screen.getByRole("heading", { name: "React Meetup" })
    ).toBeInTheDocument();
    expect(screen.getByTestId("mock-seats")).toHaveTextContent(
      "12 seats remaining"
    );
  });
});
```

تعيد دالة إنشاء البديل (factory) الكائن `{ default: ... }`، لأن `SeatCounter` يستخدم التصدير الافتراضي (default export). وإذا كان المكوّن الابن يستخدم تصديرًا مسمّى (`export function SeatCounter`)، فأعِد `{ SeatCounter: ... }` بدلًا منه.

## 4. التهيئة والتنفيذ والتحقق (Arrange, Act, Assert)

نظّم كل اختبار في ثلاث مراحل واضحة:

| المرحلة | الغرض | مثال من الاختبار الثاني |
|-------|---------|---------------------|
| **التهيئة** | إعداد البدائل الوهمية وجلسة المستخدم والواجهة المعروضة والاستعلامات عن العناصر | `vi.fn()`، `userEvent.setup()`، `render(...)`، `screen.getByRole(...)` |
| **التنفيذ** | تنفيذ فعل المستخدم | `await user.click(button)` |
| **التحقق** | التحقق من النتيجة | `expect(onConfirm).toHaveBeenCalledTimes(1)` |

## 5. ملخص سريع

1. تضع البدائل الوهمية شيئًا بسيطًا مكان الاعتمادية الحقيقية، فتبقى الاختبارات مركّزة.
2. تنشئ `vi.fn()` دالة تجسس تسجّل هل استُدعيت وكم مرة.
3. تحقق من أن دالة رد النداء تُستدعى عند التفاعل، ولا تُستدعى عند تركيب المكوّن.
4. استخدم `toHaveBeenCalledTimes(n)` للتحقق من العدد الدقيق للاستدعاءات.
5. أنشئ البدائل الوهمية واستدعِ `userEvent.setup()` داخل كل اختبار، حتى لا تتشارك الاختبارات أي حالة.
6. استخدم `vi.mock()` باعتدال لعزل الأب عن ابن معقد، مع مراعاة طريقة تصدير الابن.
7. ابنِ كل اختبار حول **التهيئة والتنفيذ والتحقق**.

## جرّب بنفسك

عدّل `RsvpButton` ليقبل الخاصية `disabled` (`<button type="button" onClick={onConfirm} disabled={disabled}>`)، ثم أضف اختبارًا يستخدم `vi.fn()` و`userEvent`، وينقر على `RsvpButton` معطّل، ثم يتأكد من أن:

1. الزر معطّل (`expect(button).toBeDisabled()`).
2. `onConfirm` لم تُستدعَ **ولو مرة واحدة** (`expect(onConfirm).not.toHaveBeenCalled()`).
