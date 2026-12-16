---
title: RAII and smart pointers
description: Let the compiler release memory, files and locks for you, even when something goes wrong.
author: Emperia Dot Dev
level: Intermediate
duration: 45 minutes
license: CC BY 4.0
featured: true
tags:
  - C++
  - Memory management
prerequisites:
  - Classes, constructors and destructors
---

# RAII and smart pointers

C++ has no garbage collector. It has something that works for more than memory: **destructors run at a known moment**, when an object goes out of scope. This guide shows how to build on that.

## The problem

```cpp title="leaky.cpp" {5}
#include <stdexcept>

void process(std::size_t count) {
    int* data = new int[count];
    if (count > 1000) throw std::runtime_error("too many");
    // ... use data ...
    delete[] data;
}
```

When the exception is thrown, `delete[]` never runs and the memory is leaked. You could add a `try` block here, and at every other exit, in every function. Sooner or later one will be missed.

## The idea

**Resource Acquisition Is Initialization** is an awkward name for a simple rule:

> Tie every resource to an object. Acquire it in the constructor, release it in the destructor.

When a scope ends, whether by `return`, by reaching the closing brace or by an exception, the destructors of its local objects run in reverse order of construction. Cleaning up is no longer something to remember.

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

The standard library follows the same rule everywhere: `std::vector` owns memory, `std::fstream` owns a file and `std::lock_guard` owns a lock.

## One owner: `std::unique_ptr`

A smart pointer is RAII for heap memory. Make `unique_ptr` your default:

```cpp
#include <memory>

auto shape = std::make_unique<Circle>(2.0);
shape->draw();
// deleted here, when `shape` goes out of scope
```

It cannot be copied, because two owners would delete the same object. It can be **moved**, which transfers ownership:

```cpp
std::unique_ptr<Shape> make_shape();          // the caller becomes the owner

auto first = make_shape();
auto second = std::move(first);               // `first` is now null
```

A `unique_ptr` normally has the size of a raw pointer and adds no work at run time.

## Several owners: `std::shared_ptr`

When it is genuinely unclear who finishes last, `shared_ptr` counts its owners. The object is deleted with the last of them.

```cpp
auto config = std::make_shared<Config>();
auto copy = config;                           // two owners now
std::cout << config.use_count();              // 2
```

The counter is updated atomically and takes extra memory, so this is not a free upgrade from `unique_ptr`.

> [!WARNING]
> Two objects that hold a `shared_ptr` to each other keep one another alive for ever. Break the cycle by making one direction a `std::weak_ptr`, which observes without owning.

## No ownership: references and raw pointers

A function that only *uses* an object does not need a smart pointer:

```cpp
void render(const Shape& shape);              // must exist
void render(const Shape* shape);              // may be null
```

Raw pointers are fine in modern C++ as long as they never own anything.

## Choosing

```mermaid
flowchart TD
    A[Do you need the heap at all?] -- No --> B[Use a local variable or a container]
    A -- Yes --> C[Does one object clearly own it?]
    C -- Yes --> D[std::unique_ptr]
    C -- No --> E[std::shared_ptr]
    E --> F[Could owners form a cycle?]
    F -- Yes --> G[Make one link a std::weak_ptr]
```

## The first example, fixed

```cpp title="fixed.cpp" {5}
#include <stdexcept>
#include <vector>

void process(std::size_t count) {
    std::vector<int> data(count);
    if (count > 1000) throw std::runtime_error("too many");
    // ... use data ...
}
```

There is no `new`, no `delete` and no smart pointer either. The best resource management is often a container that already does it.

Ready to practise? Try the [problem set](../Practice-Problems/problems.md).
