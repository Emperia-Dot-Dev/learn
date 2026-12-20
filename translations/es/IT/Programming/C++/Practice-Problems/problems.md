---
translationOf: 37c233b249c5
title: Problemas de práctica de C++
description: Seis ejercicios cortos sobre contenedores, cadenas y propiedad, cada uno con una pista y una solución.
duration: 2 horas
tags: C++, Algoritmos, Práctica
---

# Problemas de práctica de C++

Compila con las advertencias activadas. Detectarán por ti la mitad de tus errores:

```bash
g++ -std=c++20 -Wall -Wextra -o solution solution.cpp
```

Dedica al menos diez minutos a cada problema antes de abrir la pista.

## 1. Cuenta las palabras

Lee texto de la entrada estándar y muestra cuántas veces aparece cada palabra, en orden alfabético.

<details>
<summary>Pista</summary>

`std::map` mantiene sus claves ordenadas, y `map[key]` crea con el valor cero la entrada que falta.

</details>

<details>
<summary>Solución</summary>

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

## 2. Palíndromo

Escribe `bool is_palindrome(std::string_view text)` de modo que ignore las mayúsculas y minúsculas y todo lo que no sea una letra o un dígito. `"Never odd or even"` es un palíndromo.

<details>
<summary>Pista</summary>

Avanza hacia el centro con un índice desde cada extremo. Convierte a `unsigned char` antes de llamar a `std::isalnum` o `std::tolower`, porque con valores negativos el comportamiento es indefinido.

</details>

<details>
<summary>Solución</summary>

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

## 3. Suma de dos

Dados un `std::vector<int>` y un valor objetivo, devuelve los índices de dos elementos distintos que sumen ese valor, o `std::nullopt`. Intenta que sea $O(n)$.

<details>
<summary>Pista</summary>

Mientras recorres el vector, recuerda los valores que ya has visto y dónde estaban.

</details>

<details>
<summary>Solución</summary>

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

## 4. Encuentra el error

Este programa muestra valores basura o termina de forma inesperada. ¿Por qué?

```cpp
std::vector<int> numbers{1, 2, 3};
int& first = numbers[0];
numbers.push_back(4);
std::cout << first << '\n';
```

<details>
<summary>Solución</summary>

`push_back` puede necesitar más capacidad. En ese caso, el vector mueve sus elementos a memoria nueva y libera el bloque anterior, con lo que `first` queda haciendo referencia a memoria que ya no existe. Lee de nuevo el elemento después del `push_back`, o llama antes a `reserve`.

</details>

## 5. Fusiona intervalos

Dados unos intervalos como `[1,3] [2,6] [8,10]`, fusiona los que se solapan: `[1,6] [8,10]`.

<details>
<summary>Pista</summary>

Ordénalos por su inicio. Después, cada intervalo o bien amplía el último fusionado o bien empieza uno nuevo.

</details>

<details>
<summary>Solución</summary>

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

## 6. Una lista enlazada que se limpia sola

Escribe una lista simplemente enlazada de enteros con `push_front` y un destructor, **sin** escribir `delete`. Después, inserta un millón de elementos. ¿Sobrevive tu lista a su propia destrucción?

<details>
<summary>Pista</summary>

Da a cada nodo un `std::unique_ptr` al siguiente. ¿Qué aspecto tiene la pila de llamadas cuando se destruye el primer nodo?

</details>

<details>
<summary>Solución</summary>

Al destruir el primer nodo se destruye el segundo, que destruye el tercero, y así sucesivamente. Con suficientes nodos, esta recursión desborda la pila. Desenlázalos en un bucle:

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
