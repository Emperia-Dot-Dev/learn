---
translationOf: fde5a70643c7
title: RAII y punteros inteligentes
description: Deja que el compilador libere por ti la memoria, los archivos y los bloqueos, incluso cuando algo sale mal.
duration: 45 minutos
tags:
  - C++
  - Gestión de memoria
prerequisites:
  - Clases, constructores y destructores
---

# RAII y punteros inteligentes

C++ no tiene recolector de basura. Tiene algo que sirve para más cosas que la memoria: **los destructores se ejecutan en un momento conocido**, cuando un objeto sale de su ámbito. Esta guía muestra cómo aprovecharlo.

## El problema

```cpp title="leaky.cpp" {5}
#include <stdexcept>

void process(std::size_t count) {
    int* data = new int[count];
    if (count > 1000) throw std::runtime_error("too many");
    // ... use data ...
    delete[] data;
}
```

Cuando se lanza la excepción, `delete[]` nunca se ejecuta y se produce una fuga de memoria. Podrías añadir un bloque `try` aquí, y en todas las demás salidas, en todas las funciones. Tarde o temprano se te escapará una.

## La idea

**Resource Acquisition Is Initialization** («adquirir un recurso es inicializar») es un nombre poco afortunado para una regla sencilla:

> Ata cada recurso a un objeto. Adquiérelo en el constructor y libéralo en el destructor.

Cuando termina un ámbito, ya sea por un `return`, por llegar a la llave de cierre o por una excepción, los destructores de sus objetos locales se ejecutan en el orden inverso al de construcción. Liberar los recursos deja de ser algo que haya que recordar.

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

La biblioteca estándar sigue la misma regla en todas partes: `std::vector` es propietario de memoria, `std::fstream` es propietario de un archivo y `std::lock_guard` es propietario de un bloqueo.

## Un propietario: `std::unique_ptr`

Un puntero inteligente es RAII para la memoria del heap. Haz de `unique_ptr` tu opción predeterminada:

```cpp
#include <memory>

auto shape = std::make_unique<Circle>(2.0);
shape->draw();
// deleted here, when `shape` goes out of scope
```

No se puede copiar, porque dos propietarios borrarían el mismo objeto. Sí se puede **mover**, lo que transfiere la propiedad:

```cpp
std::unique_ptr<Shape> make_shape();          // the caller becomes the owner

auto first = make_shape();
auto second = std::move(first);               // `first` is now null
```

Un `unique_ptr` normalmente ocupa lo mismo que un puntero crudo y no añade trabajo en tiempo de ejecución.

## Varios propietarios: `std::shared_ptr`

Cuando de verdad no está claro quién termina el último, `shared_ptr` cuenta sus propietarios. El objeto se borra con el último de ellos.

```cpp
auto config = std::make_shared<Config>();
auto copy = config;                           // two owners now
std::cout << config.use_count();              // 2
```

El contador se actualiza de forma atómica y ocupa memoria adicional, así que no es una mejora gratuita respecto a `unique_ptr`.

> [!WARNING]
> Dos objetos que se apuntan entre sí con un `shared_ptr` se mantienen vivos mutuamente para siempre. Rompe el ciclo haciendo que una de las direcciones sea un `std::weak_ptr`, que observa sin ser propietario.

## Sin propiedad: referencias y punteros crudos

Una función que solo *usa* un objeto no necesita un puntero inteligente:

```cpp
void render(const Shape& shape);              // must exist
void render(const Shape* shape);              // may be null
```

Los punteros crudos no son un problema en C++ moderno, siempre que nunca sean propietarios de nada.

## Cómo elegir

```mermaid
flowchart TD
    A[¿Necesitas el heap?] -- No --> B[Usa una variable local o un contenedor]
    A -- Sí --> C[¿Hay un objeto que sea claramente el propietario?]
    C -- Sí --> D[std::unique_ptr]
    C -- No --> E[std::shared_ptr]
    E --> F[¿Podrían los propietarios formar un ciclo?]
    F -- Sí --> G[Convierte uno de los enlaces en un std::weak_ptr]
```

## El primer ejemplo, corregido

```cpp title="fixed.cpp" {5}
#include <stdexcept>
#include <vector>

void process(std::size_t count) {
    std::vector<int> data(count);
    if (count > 1000) throw std::runtime_error("too many");
    // ... use data ...
}
```

No hay `new`, ni `delete`, ni tampoco un puntero inteligente. A menudo, la mejor gestión de recursos es un contenedor que ya se encarga de ella.

¿Quieres practicar? Prueba la [serie de problemas](../Practice-Problems/problems.md).
