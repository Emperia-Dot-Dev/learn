---
title: C++ practice problems
description: Six short exercises on containers, strings and ownership, each with a hint and a solution.
author: Emperia Dot Dev
level: Intermediate
duration: 2 hours
license: CC BY 4.0
tags: C++, Algorithms, Practice
---

# C++ practice problems

Compile with warnings on. They will catch half of your mistakes for you:

```bash
g++ -std=c++20 -Wall -Wextra -o solution solution.cpp
```

Try each problem for at least ten minutes before opening the hint.

## 1. Count the words

Read text from standard input and print how often each word appears, in alphabetical order.

<details>
<summary>Hint</summary>

`std::map` keeps its keys sorted, and `map[key]` creates a missing entry with the value zero.

</details>

<details>
<summary>Solution</summary>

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

## 2. Palindrome

Write `bool is_palindrome(std::string_view text)` that ignores case and anything that is not a letter or digit. `"Never odd or even"` is a palindrome.

<details>
<summary>Hint</summary>

Walk inwards with one index from each end. Convert to `unsigned char` before calling `std::isalnum` or `std::tolower`, because negative values are undefined behaviour.

</details>

<details>
<summary>Solution</summary>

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

## 3. Two sum

Given a `std::vector<int>` and a target, return the indices of two different elements that add up to the target, or `std::nullopt`. Aim for $O(n)$.

<details>
<summary>Hint</summary>

While walking through the vector, remember the values you have already seen and where they were.

</details>

<details>
<summary>Solution</summary>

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

## 4. Find the bug

This program prints garbage, or crashes. Why?

```cpp
std::vector<int> numbers{1, 2, 3};
int& first = numbers[0];
numbers.push_back(4);
std::cout << first << '\n';
```

<details>
<summary>Solution</summary>

`push_back` may need more capacity. The vector then moves its elements to new memory and frees the old block, which leaves `first` referring to memory that is gone. Read the element again after the `push_back`, or call `reserve` beforehand.

</details>

## 5. Merge intervals

Given intervals such as `[1,3] [2,6] [8,10]`, merge the ones that overlap: `[1,6] [8,10]`.

<details>
<summary>Hint</summary>

Sort by start. An interval then either extends the last merged one or begins a new one.

</details>

<details>
<summary>Solution</summary>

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

## 6. A linked list that cleans up

Write a singly linked list of integers with `push_front` and a destructor, **without** writing `delete`. Then push a million elements. Does your list survive its own destruction?

<details>
<summary>Hint</summary>

Give each node a `std::unique_ptr` to the next one. What does the call stack look like when the first node is destroyed?

</details>

<details>
<summary>Solution</summary>

Destroying the first node destroys the second, which destroys the third, and so on. With enough nodes this recursion overflows the stack. Unlink them in a loop instead:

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
