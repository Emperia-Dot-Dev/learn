---
translationOf: fde5a70643c7
title: أسلوب RAII والمؤشرات الذكية
description: دع المترجم (compiler) يحرر الذاكرة والملفات والأقفال بدلًا منك، حتى عندما يقع خطأ.
duration: 45 دقيقة
tags:
  - C++
  - إدارة الذاكرة
prerequisites:
  - الأصناف والبواني والهوادم (classes, constructors, destructors)
---

# أسلوب RAII والمؤشرات الذكية

ليس في C++ جامع مهملات (garbage collector). لكن فيها شيئًا لا يقتصر نفعه على الذاكرة: **تعمل الهوادم (destructors) في لحظة معلومة**، هي لحظة خروج الكائن من نطاقه (scope). يوضح هذا الشرح كيف تبني على ذلك.

## المشكلة

```cpp title="leaky.cpp" {5}
#include <stdexcept>

void process(std::size_t count) {
    int* data = new int[count];
    if (count > 1000) throw std::runtime_error("too many");
    // ... use data ...
    delete[] data;
}
```

عندما يُرمى الاستثناء (exception)، لا يُنفَّذ `delete[]` أبدًا وتتسرب الذاكرة. يمكنك أن تضيف كتلة `try` هنا، وعند كل مخرج آخر، وفي كل دالة. لكنك ستنسى واحدة منها عاجلًا أم آجلًا.

## الفكرة

عبارة **Resource Acquisition Is Initialization** (أي «الحصول على المورد هو التهيئة») اسم غريب لقاعدة بسيطة:

> اربط كل مورد بكائن. احصل على المورد في الباني (constructor)، وحرره في الهادم (destructor).

عندما ينتهي النطاق، سواء بتعليمة `return` أو بالوصول إلى القوس الختامي أو باستثناء، تعمل هوادم كائناته المحلية بعكس ترتيب بنائها. وهكذا لم يعد التنظيف شيئًا عليك أن تتذكره.

```cpp title="file.hpp"
#include <cstdio>
#include <stdexcept>

class File {
public:
    explicit File(const char* path) : handle_{std::fopen(path, "r")} {
        if (!handle_) throw std::runtime_error("cannot open file");
    }
    ~File() { std::fclose(handle_); }

    // A copy would close the same file twice.
    File(const File&) = delete;
    File& operator=(const File&) = delete;

    std::FILE* get() const { return handle_; }

private:
    std::FILE* handle_;
};
```

تتبع المكتبة القياسية القاعدة نفسها في كل مكان: يملك `std::vector` ذاكرة، ويملك `std::fstream` ملفًا، ويملك `std::lock_guard` قفلًا.

## مالك واحد: `std::unique_ptr`

المؤشر الذكي (smart pointer) هو تطبيق RAII على ذاكرة الكومة (heap). اجعل `unique_ptr` خيارك الافتراضي:

```cpp
#include <memory>

auto shape = std::make_unique<Circle>(2.0);
shape->draw();
// deleted here, when `shape` goes out of scope
```

لا يمكن نسخه، لأن وجود مالكَين يعني حذف الكائن نفسه مرتين. لكن يمكن **نقله** (move)، وهذا ينقل الملكية (ownership):

```cpp
std::unique_ptr<Shape> make_shape();          // the caller becomes the owner

auto first = make_shape();
auto second = std::move(first);               // `first` is now null
```

حجم `unique_ptr` يساوي عادةً حجم المؤشر الخام (raw pointer)، ولا يضيف أي عمل وقت التشغيل.

## عدة مالكين: `std::shared_ptr`

عندما لا يكون واضحًا حقًا من سينتهي أخيرًا، يعدّ `shared_ptr` مالكيه. ويُحذف الكائن مع آخرهم.

```cpp
auto config = std::make_shared<Config>();
auto copy = config;                           // two owners now
std::cout << config.use_count();              // 2
```

يُحدَّث العداد بعمليات ذرية (atomic) ويستهلك ذاكرة إضافية. لذلك لا يحل محل `unique_ptr` دون ثمن.

> [!WARNING]
> إذا كان لدى كل من كائنين `shared_ptr` يشير إلى الآخر، أبقى كل منهما الآخر حيًا إلى الأبد. اكسر الحلقة بأن تجعل أحد الاتجاهين `std::weak_ptr`، فهو يراقب الكائن دون أن يملكه.

## بلا ملكية: المراجع والمؤشرات الخام

الدالة التي *تستخدم* الكائن فقط لا تحتاج إلى مؤشر ذكي:

```cpp
void render(const Shape& shape);              // must exist
void render(const Shape* shape);              // may be null
```

لا بأس بالمؤشرات الخام في C++ الحديثة ما دامت لا تملك شيئًا أبدًا.

## كيف تختار

```mermaid
flowchart TD
    A[هل تحتاج إلى الكومة أصلًا؟] -- لا --> B[استخدم متغيرًا محليًا أو حاوية]
    A -- نعم --> C[هل يملكه كائن واحد بوضوح؟]
    C -- نعم --> D[std::unique_ptr]
    C -- لا --> E[std::shared_ptr]
    E --> F[هل يمكن أن يشكّل المالكون حلقة؟]
    F -- نعم --> G[اجعل إحدى الوصلات std::weak_ptr]
```

## المثال الأول بعد إصلاحه

```cpp title="fixed.cpp" {5}
#include <stdexcept>
#include <vector>

void process(std::size_t count) {
    std::vector<int> data(count);
    if (count > 1000) throw std::runtime_error("too many");
    // ... use data ...
}
```

لا يوجد هنا `new` ولا `delete`، ولا حتى مؤشر ذكي. أفضل إدارة للموارد هي غالبًا حاوية (container) تتولى ذلك بالفعل.

هل أنت مستعد للتدريب؟ جرّب [مجموعة المسائل](../Practice-Problems/problems.md).
