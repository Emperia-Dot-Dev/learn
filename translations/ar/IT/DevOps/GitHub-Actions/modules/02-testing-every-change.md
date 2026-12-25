---
translationOf: b3cdf3ebdc30
title: اختبار كل تغيير
description: شغّل فحص التنسيق والاختبارات عند كل دفع وكل طلب سحب، على عدة إصدارات من Node.js، دون تنزيل الاعتماديات في كل مرة.
---

# اختبار كل تغيير

سير العمل الذي يلقي التحية يثبت أن التوصيلات تعمل. والآن اجعله يستحق مكانه: يجب أن يثبت كل دفع (push) إلى `main` وكل طلب سحب (pull request) أن الشيفرة منسقة وأن الاختبارات تنجح.

## المشروع

ستختبر رسالة الترحيب في الخادم من دورة أساسيات Docker، بعد نقلها إلى دالة مستقلة. أضف هذه الملفات إلى مستودعك:

```js title="greet.js"
export function greet(name = "world") {
  return `Hello, ${name}!`;
}
```

```js title="greet.test.js"
import { test } from "node:test";
import assert from "node:assert/strict";
import { greet } from "./greet.js";

test("greets someone by name, or the world", () => {
  assert.equal(greet("Amira"), "Hello, Amira!");
  assert.equal(greet(), "Hello, world!");
});
```

```json title="package.json"
{
  "name": "hello-server",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test",
    "format": "prettier --check ."
  },
  "devDependencies": {
    "prettier": "^3.10.3"
  }
}
```

يشغّل الأمر `node --test` الاختبارات بالأداة المدمجة في Node.js، أما [Prettier](https://prettier.io/) فيتحقق من أن كل الملفات، ومنها ملفات سير العمل، منسقة بالطريقة نفسها. أضف ملف `.gitignore` يحتوي على السطر `node_modules`، وشغّل الأداتين على جهازك قبل أن تؤتمتهما. ينشئ `npm install` أيضًا الملف `package-lock.json`، الذي يسجّل الإصدار الدقيق لكل اعتمادية: أودِعه مع بقية الملفات، لأن سير العمل يحتاج إليه.

```bash
npm install && npm test && npm run format
```

## سير العمل

```yaml title=".github/workflows/ci.yml"
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  format:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run format

  test:
    needs: format
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [24, 26]
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: ${{ matrix.node-version }}
          cache: npm
      - run: npm ci
      - run: npm test
```

تغطي الأحداث المُطلِقة (triggers) الطريقتين اللتين تصل بهما الشيفرة إلى `main`. ويقتصر الدفع هنا على `main`، لأن الفرع الذي له طلب سحب مفتوح سيُختبر مرتين عند كل دفع لولا ذلك.

يثبّت `actions/setup-node` إصدار Node.js الذي تطلبه. في المشغّل (runner) إصدار مثبّت مسبقًا، لكن GitHub هو من يختاره، ولا ينبغي أبدًا أن تكون ترقية لم تخطط لها هي ما يحوّل بناءك إلى الأحمر. ويمرر `with:` المدخلات إلى الإجراء (action)، كما تمرر الوسائط القيم إلى الدالة.

`npm ci` هو أمر التثبيت المخصص للآلات. فهو يثبّت بالضبط ما يذكره ملف القفل (lock file)، في مجلد `node_modules` فارغ، ويتوقف بخطأ إذا اختلف `package.json` عن ملف القفل.

تعمل المهام (jobs) في الوقت نفسه ما لم تعتمد إحداها على أخرى عبر `needs`. وهنا تنتظر `test` انتهاء `format`، وتُتخطى إذا فشلت `format`: فلا فائدة من دفع ثمن دقائق من الاختبارات بعد أن فشل فحص لا يستغرق إلا بضع ثوانٍ.

## تخزين الاعتماديات مؤقتًا

يجعل `cache: npm` الإجراء `setup-node` يحفظ ذاكرة التخزين المؤقت (cache) التي يضع فيها npm ما ينزّله في نهاية المهمة، ويستعيدها في بداية المهمة التالية. ويتضمن مفتاح التخزين المؤقت قيمة تجزئة (hash) للملف `package-lock.json`، فإذا غيّرت اعتمادية بدأ تخزين مؤقت جديد. أما `node_modules` نفسه فلا يُخزَّن مؤقتًا: ما زال `npm ci` يبنيه، لكن من ملفات موجودة على المشغّل بدلًا من الشبكة. ويمكن لطلبات السحب أن تستعيد ما خُزّن مؤقتًا على `main`، ويحذف GitHub أي ذاكرة مؤقتة لم يستخدمها أحد لمدة 7 أيام. ولأن كل من يستطيع فتح طلب سحب يستطيع قراءتها، فلا تكتب أبدًا رمز وصول (token) أو كلمة مرور في مجلد مخزّن مؤقتًا.

## مهمة واحدة وعدة إصدارات

يشغّل `strategy.matrix` المهمة نفسها مرة لكل قيمة. فمع `node-version: [24, 26]` توجد مهمتا اختبار، `test (24)` و`test (26)`، تعملان جنبًا إلى جنب. و`${{ matrix.node-version }}` **تعبير** (expression): يضع GitHub مكانه قيمته في المهمة الحالية قبل أن تعمل الخطوة. وكل مفتاح إضافي يضاعف عدد المهام، فإضافة `os: [ubuntu-latest, windows-latest]` تجعلها أربعًا.

افتراضيًا، تعمل المصفوفة (matrix) بمبدأ **التوقف عند أول فشل** (fail fast): ما إن تفشل إحدى مهامها حتى يلغي GitHub المهام الأخرى. هذا يوفر الوقت، لكنه يخفي ما إذا كانت المشكلة تصيب كل الإصدارات. أضف `fail-fast: false` تحت `strategy` عندما تريد كل النتائج.

## جعل الفحوص إلزامية

علامة الخطأ الحمراء لا تمنع أحدًا من الدمج. افتح **Settings > Rules > Rulesets**، وأنشئ مجموعة قواعد (ruleset) للفرع `main`، وفعّل **Require status checks to pass**، ثم أضف `format` و`test (24)` و`test (26)`. بعد ذلك لا يمكن دمج طلب السحب إلا عندما تصبح الفحوص الثلاثة خضراء.

## جرّب بنفسك

1. في فرع جديد، غيّر التحية المتوقعة في الاختبار، وافتح طلب سحب، وراقب الفحص وهو يفشل. ثم أصلحه وادفع من جديد.
2. أزح السطر `return` في `greet.js` بأربع مسافات بدلًا من اثنتين. أي مهمة تفشل؟ وماذا يحدث لمهام الاختبار؟
3. أضف `22` إلى المصفوفة. كم مهمة اختبار تعمل الآن؟ وهل تنجح كلها؟

عندما تنتهي، تحقق مما تتذكره في [الاختبار](../quizzes/quiz.md).

التالي: [الأسرار والأمان](03-secrets-and-security.md).
