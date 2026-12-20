---
translationOf: fde5a70643c7
title: RAII und Smart Pointer
description: Lass den Compiler Speicher, Dateien und Locks für dich freigeben, auch wenn etwas schiefgeht.
duration: 45 Minuten
tags:
  - C++
  - Speicherverwaltung
prerequisites:
  - Klassen, Konstruktoren und Destruktoren
---

# RAII und Smart Pointer

C++ hat keine Garbage Collection. Es hat etwas, das nicht nur bei Speicher hilft: **Destruktoren laufen zu einem bekannten Zeitpunkt**, nämlich wenn ein Objekt seinen Gültigkeitsbereich verlässt. Diese Anleitung zeigt, wie du darauf aufbaust.

## Das Problem

```cpp title="leaky.cpp" {5}
#include <stdexcept>

void process(std::size_t count) {
    int* data = new int[count];
    if (count > 1000) throw std::runtime_error("too many");
    // ... use data ...
    delete[] data;
}
```

Wird die Exception geworfen, läuft `delete[]` nie, und es entsteht ein Speicherleck. Du könntest hier einen `try`-Block ergänzen, und an jedem anderen Ausgang ebenso, in jeder Funktion. Früher oder später wird einer vergessen.

## Die Idee

**Resource Acquisition Is Initialization** ist ein sperriger Name für eine schlichte Regel:

> Binde jede Ressource an ein Objekt. Belege sie im Konstruktor und gib sie im Destruktor wieder frei.

Wenn ein Gültigkeitsbereich endet, ob durch `return`, an der schließenden Klammer oder durch eine Exception, laufen die Destruktoren seiner lokalen Objekte in umgekehrter Reihenfolge ihrer Konstruktion. Ans Aufräumen musst du dann nicht mehr denken.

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

Die Standardbibliothek folgt überall derselben Regel: `std::vector` besitzt Speicher, `std::fstream` besitzt eine Datei und `std::lock_guard` besitzt einen Lock.

## Ein Besitzer: `std::unique_ptr`

Ein Smart Pointer ist RAII für Speicher auf dem Heap. Mach `unique_ptr` zu deiner ersten Wahl:

```cpp
#include <memory>

auto shape = std::make_unique<Circle>(2.0);
shape->draw();
// deleted here, when `shape` goes out of scope
```

Er lässt sich nicht kopieren, denn zwei Besitzer würden dasselbe Objekt löschen. Er lässt sich aber **verschieben** (englisch „move“), und dabei geht der Besitz über:

```cpp
std::unique_ptr<Shape> make_shape();          // the caller becomes the owner

auto first = make_shape();
auto second = std::move(first);               // `first` is now null
```

Ein `unique_ptr` ist normalerweise so groß wie ein roher Zeiger und verursacht zur Laufzeit keine zusätzliche Arbeit.

## Mehrere Besitzer: `std::shared_ptr`

Wenn wirklich unklar ist, wer zuletzt fertig wird, zählt `shared_ptr` seine Besitzer. Das Objekt wird mit dem letzten von ihnen gelöscht.

```cpp
auto config = std::make_shared<Config>();
auto copy = config;                           // two owners now
std::cout << config.use_count();              // 2
```

Der Zähler wird atomar aktualisiert und braucht zusätzlichen Speicher. Ein kostenloses Upgrade von `unique_ptr` ist das also nicht.

> [!WARNING]
> Zwei Objekte, die gegenseitig einen `shared_ptr` aufeinander halten, halten sich für immer am Leben. Durchbrich den Zyklus, indem du in einer Richtung einen `std::weak_ptr` verwendest, der beobachtet, ohne zu besitzen.

## Kein Besitz: Referenzen und rohe Zeiger

Eine Funktion, die ein Objekt nur *benutzt*, braucht keinen Smart Pointer:

```cpp
void render(const Shape& shape);              // must exist
void render(const Shape* shape);              // may be null
```

Rohe Zeiger sind in modernem C++ völlig in Ordnung, solange sie nie etwas besitzen.

## Die richtige Wahl

```mermaid
flowchart TD
    A[Brauchst du den Heap überhaupt?] -- Nein --> B[Nimm eine lokale Variable oder einen Container]
    A -- Ja --> C[Gibt es genau einen klaren Besitzer?]
    C -- Ja --> D[std::unique_ptr]
    C -- Nein --> E[std::shared_ptr]
    E --> F[Könnten die Besitzer einen Zyklus bilden?]
    F -- Ja --> G[Mach eine Verbindung zum std::weak_ptr]
```

## Das erste Beispiel, jetzt richtig

```cpp title="fixed.cpp" {5}
#include <stdexcept>
#include <vector>

void process(std::size_t count) {
    std::vector<int> data(count);
    if (count > 1000) throw std::runtime_error("too many");
    // ... use data ...
}
```

Hier gibt es kein `new`, kein `delete` und auch keinen Smart Pointer. Die beste Ressourcenverwaltung ist oft ein Container, der das schon erledigt.

Bereit zum Üben? Versuch dich an der [Aufgabensammlung](../Practice-Problems/problems.md).
