---
translationOf: 37c233b249c5
title: Übungsaufgaben zu C++
description: Sechs kurze Aufgaben zu Containern, Strings und Besitz, jeweils mit Tipp und Lösung.
duration: 2 Stunden
tags: C++, Algorithmen, Übung
---

# Übungsaufgaben zu C++

Kompiliere mit eingeschalteten Warnungen. Sie finden die Hälfte deiner Fehler für dich:

```bash
g++ -std=c++20 -Wall -Wextra -o solution solution.cpp
```

Versuch dich an jeder Aufgabe mindestens zehn Minuten lang, bevor du den Tipp öffnest.

## 1. Wörter zählen

Lies Text von der Standardeingabe und gib in alphabetischer Reihenfolge aus, wie oft jedes Wort vorkommt.

<details>
<summary>Tipp</summary>

`std::map` hält seine Schlüssel sortiert, und `map[key]` legt einen fehlenden Eintrag mit dem Wert null an.

</details>

<details>
<summary>Lösung</summary>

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

## 2. Palindrom

Schreib `bool is_palindrome(std::string_view text)`. Die Funktion soll Groß- und Kleinschreibung ignorieren, ebenso alles, was weder Buchstabe noch Ziffer ist. `"Never odd or even"` ist ein Palindrom.

<details>
<summary>Tipp</summary>

Lauf mit je einem Index von beiden Enden nach innen. Wandle in `unsigned char` um, bevor du `std::isalnum` oder `std::tolower` aufrufst, denn negative Werte führen zu undefiniertem Verhalten.

</details>

<details>
<summary>Lösung</summary>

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

## 3. Summe aus zwei Zahlen

Gegeben sind ein `std::vector<int>` und ein Zielwert. Gib die Indizes zweier verschiedener Elemente zurück, die zusammen den Zielwert ergeben, oder `std::nullopt`. Strebe $O(n)$ an.

<details>
<summary>Tipp</summary>

Merk dir beim Durchlaufen des Vektors, welche Werte du schon gesehen hast und wo sie standen.

</details>

<details>
<summary>Lösung</summary>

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

## 4. Finde den Fehler

Dieses Programm gibt Unsinn aus oder stürzt ab. Warum?

```cpp
std::vector<int> numbers{1, 2, 3};
int& first = numbers[0];
numbers.push_back(4);
std::cout << first << '\n';
```

<details>
<summary>Lösung</summary>

`push_back` braucht womöglich mehr Kapazität. Der Vektor verschiebt seine Elemente dann in neuen Speicher und gibt den alten Block frei. Damit verweist `first` auf Speicher, den es nicht mehr gibt. Lies das Element nach dem `push_back` noch einmal aus, oder ruf vorher `reserve` auf.

</details>

## 5. Intervalle zusammenfassen

Gegeben sind Intervalle wie `[1,3] [2,6] [8,10]`. Fasse diejenigen zusammen, die sich überlappen: `[1,6] [8,10]`.

<details>
<summary>Tipp</summary>

Sortiere nach dem Anfang. Ein Intervall verlängert dann entweder das zuletzt zusammengefasste, oder es beginnt ein neues.

</details>

<details>
<summary>Lösung</summary>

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

## 6. Eine verkettete Liste, die hinter sich aufräumt

Schreib eine einfach verkettete Liste aus ganzen Zahlen mit `push_front` und einem Destruktor, **ohne** `delete` zu schreiben. Füg dann eine Million Elemente ein. Übersteht deine Liste ihre eigene Zerstörung?

<details>
<summary>Tipp</summary>

Gib jedem Knoten einen `std::unique_ptr` auf den nächsten. Wie sieht der Aufrufstack aus, wenn der erste Knoten zerstört wird?

</details>

<details>
<summary>Lösung</summary>

Die Zerstörung des ersten Knotens zerstört den zweiten, dieser den dritten und so weiter. Bei genügend Knoten lässt diese Rekursion den Stack überlaufen. Häng die Knoten stattdessen in einer Schleife aus:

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
