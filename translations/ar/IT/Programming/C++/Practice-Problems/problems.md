---
translationOf: 37c233b249c5
title: مسائل تدريبية في C++
description: ستة تمارين قصيرة عن الحاويات والنصوص والملكية، ولكل منها تلميح وحل.
duration: ساعتان
tags: C++, الخوارزميات, تدريب
---

# مسائل تدريبية في C++

فعّل التحذيرات عند الترجمة، فهي تكتشف نصف أخطائك بدلًا منك:

```bash
g++ -std=c++20 -Wall -Wextra -o solution solution.cpp
```

حاول في كل مسألة عشر دقائق على الأقل قبل أن تفتح التلميح.

## 1. عدّ الكلمات

اقرأ نصًا من الدخل القياسي، واطبع عدد مرات ظهور كل كلمة بالترتيب الأبجدي.

<details>
<summary>تلميح</summary>

تُبقي `std::map` مفاتيحها مرتبة، وتنشئ `map[key]` العنصر الناقص بالقيمة صفر.

</details>

<details>
<summary>الحل</summary>

```cpp
#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> counts;
    for (std::string word; std::cin >> word;) ++counts[word];
    for (const auto& [word, count] : counts) std::cout << word << ' ' << count << '\n';
}
```

</details>

## 2. النص المتناظر

النص المتناظر (palindrome) يُقرأ بالطريقة نفسها من الجهتين. اكتب `bool is_palindrome(std::string_view text)` بحيث تتجاهل حالة الأحرف وكل ما ليس حرفًا أو رقمًا. مثلًا، `"Never odd or even"` نص متناظر.

<details>
<summary>تلميح</summary>

تقدّم نحو الوسط بفهرسين (index)، واحد من كل طرف. حوّل الحرف إلى `unsigned char` قبل استدعاء `std::isalnum` أو `std::tolower`، لأن القيم السالبة تؤدي إلى سلوك غير معرّف (undefined behaviour).

</details>

<details>
<summary>الحل</summary>

```cpp
#include <cctype>
#include <string_view>

bool is_palindrome(std::string_view text) {
    std::size_t left = 0, right = text.size();
    while (left < right) {
        const auto a = static_cast<unsigned char>(text[left]);
        const auto b = static_cast<unsigned char>(text[right - 1]);
        if (!std::isalnum(a)) { ++left; continue; }
        if (!std::isalnum(b)) { --right; continue; }
        if (std::tolower(a) != std::tolower(b)) return false;
        ++left;
        --right;
    }
    return true;
}
```

</details>

## 3. مجموع عنصرين

لديك `std::vector<int>` وقيمة مطلوبة. أعد فهرسي عنصرين مختلفين مجموعهما يساوي القيمة المطلوبة، أو `std::nullopt` إن لم يوجدا. حاول أن تصل إلى $O(n)$.

<details>
<summary>تلميح</summary>

أثناء المرور على العناصر، تذكّر القيم التي رأيتها من قبل ومواضعها.

</details>

<details>
<summary>الحل</summary>

```cpp
#include <optional>
#include <unordered_map>
#include <utility>
#include <vector>

std::optional<std::pair<std::size_t, std::size_t>>
two_sum(const std::vector<int>& values, int target) {
    std::unordered_map<int, std::size_t> seen;
    for (std::size_t i = 0; i < values.size(); ++i) {
        if (auto match = seen.find(target - values[i]); match != seen.end())
            return std::pair{match->second, i};
        seen[values[i]] = i;
    }
    return std::nullopt;
}
```

</details>

## 4. ابحث عن الخطأ

يطبع هذا البرنامج قيمًا لا معنى لها، أو ينهار. لماذا؟

```cpp
std::vector<int> numbers{1, 2, 3};
int& first = numbers[0];
numbers.push_back(4);
std::cout << first << '\n';
```

<details>
<summary>الحل</summary>

قد تحتاج `push_back` إلى سعة أكبر. عندئذٍ ينقل الكائن vector عناصره إلى ذاكرة جديدة ويحرر الكتلة القديمة، فيبقى `first` مرجعًا إلى ذاكرة لم تعد موجودة. اقرأ العنصر من جديد بعد `push_back`، أو استدعِ `reserve` قبلها.

</details>

## 5. دمج الفترات

لديك فترات مثل `[1,3] [2,6] [8,10]`. ادمج الفترات المتداخلة لتحصل على `[1,6] [8,10]`.

<details>
<summary>تلميح</summary>

رتّب الفترات حسب بدايتها. بعد ذلك، كل فترة إما أن تمدّد آخر فترة مدموجة وإما أن تبدأ فترة جديدة.

</details>

<details>
<summary>الحل</summary>

```cpp
#include <algorithm>
#include <utility>
#include <vector>

using Interval = std::pair<int, int>;

std::vector<Interval> merge(std::vector<Interval> intervals) {
    std::ranges::sort(intervals);
    std::vector<Interval> merged;
    for (const auto& [start, end] : intervals) {
        if (!merged.empty() && start <= merged.back().second)
            merged.back().second = std::max(merged.back().second, end);
        else
            merged.emplace_back(start, end);
    }
    return merged;
}
```

</details>

## 6. قائمة مترابطة تنظف نفسها

اكتب قائمة مترابطة (linked list) أحادية الاتجاه للأعداد الصحيحة، فيها `push_front` وهادم (destructor)، **دون** أن تكتب `delete`. ثم أضف إليها مليون عنصر. هل تنجو قائمتك من هدم نفسها؟

<details>
<summary>تلميح</summary>

أعطِ كل عقدة `std::unique_ptr` يشير إلى العقدة التالية. كيف يبدو مكدس الاستدعاءات (call stack) عندما تُهدم العقدة الأولى؟

</details>

<details>
<summary>الحل</summary>

هدم العقدة الأولى يهدم الثانية، والثانية تهدم الثالثة، وهكذا. ومع عدد كافٍ من العقد يؤدي هذا الاستدعاء الذاتي (recursion) إلى تجاوز سعة المكدس. افصل العقد عن بعضها في حلقة بدلًا من ذلك:

```cpp
#include <memory>
#include <utility>

class List {
    struct Node {
        int value;
        std::unique_ptr<Node> next;
    };
    std::unique_ptr<Node> head_;

public:
    void push_front(int value) {
        head_ = std::make_unique<Node>(value, std::move(head_));
    }
    ~List() {
        while (head_) head_ = std::move(head_->next);
    }
};
```

</details>
