---
translationOf: 37c233b249c5
title: Exercices de C++
description: Six exercices courts sur les conteneurs, les chaînes et la propriété, chacun avec un indice et une solution.
duration: 2 heures
tags: C++, Algorithmes, Entraînement
---

# Exercices de C++

Compilez avec les avertissements activés. Ils repéreront la moitié de vos erreurs à votre place :

```bash
g++ -std=c++20 -Wall -Wextra -o solution solution.cpp
```

Essayez chaque exercice pendant au moins dix minutes avant d’ouvrir l’indice.

## 1. Compter les mots

Lisez du texte sur l’entrée standard et affichez le nombre d’apparitions de chaque mot, par ordre alphabétique.

<details>
<summary>Indice</summary>

`std::map` garde ses clés triées, et `map[key]` crée une entrée manquante avec la valeur zéro.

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

Écrivez `bool is_palindrome(std::string_view text)`, qui ignore la casse et tout ce qui n’est ni une lettre ni un chiffre. `"Never odd or even"` est un palindrome.

<details>
<summary>Indice</summary>

Avancez vers le milieu avec deux indices, un à partir de chaque extrémité. Convertissez en `unsigned char` avant d’appeler `std::isalnum` ou `std::tolower`, car les valeurs négatives provoquent un comportement indéfini.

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

## 3. Somme de deux éléments

À partir d’un `std::vector<int>` et d’une valeur cible, renvoyez les indices de deux éléments différents dont la somme est égale à la cible, ou `std::nullopt`. Visez $O(n)$.

<details>
<summary>Indice</summary>

En parcourant le vecteur, retenez les valeurs déjà vues et l’endroit où elles se trouvaient.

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

## 4. Trouver le bug

Ce programme affiche n’importe quoi, ou plante. Pourquoi ?

```cpp
std::vector<int> numbers{1, 2, 3};
int& first = numbers[0];
numbers.push_back(4);
std::cout << first << '\n';
```

<details>
<summary>Solution</summary>

`push_back` peut avoir besoin de plus de capacité. Le vecteur déplace alors ses éléments vers une nouvelle zone de mémoire et libère l’ancien bloc : `first` fait référence à de la mémoire qui n’existe plus. Relisez l’élément après le `push_back`, ou appelez `reserve` au préalable.

</details>

## 5. Fusionner des intervalles

À partir d’intervalles comme `[1,3] [2,6] [8,10]`, fusionnez ceux qui se chevauchent : `[1,6] [8,10]`.

<details>
<summary>Indice</summary>

Triez selon le début. Un intervalle prolonge alors le dernier intervalle fusionné, ou en commence un nouveau.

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

## 6. Une liste chaînée qui fait le ménage

Écrivez une liste simplement chaînée d’entiers avec `push_front` et un destructeur, **sans** écrire `delete`. Ajoutez ensuite un million d’éléments. Votre liste survit-elle à sa propre destruction ?

<details>
<summary>Indice</summary>

Donnez à chaque nœud un `std::unique_ptr` vers le suivant. À quoi ressemble la pile d’appels quand le premier nœud est détruit ?

</details>

<details>
<summary>Solution</summary>

Détruire le premier nœud détruit le deuxième, qui détruit le troisième, et ainsi de suite. Avec assez de nœuds, cette récursion fait déborder la pile. Détachez-les plutôt dans une boucle :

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
