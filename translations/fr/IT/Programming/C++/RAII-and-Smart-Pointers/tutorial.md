---
translationOf: fde5a70643c7
title: RAII et pointeurs intelligents
description: Laissez le compilateur libérer la mémoire, les fichiers et les verrous à votre place, même quand quelque chose se passe mal.
duration: 45 minutes
tags:
  - C++
  - Gestion de la mémoire
prerequisites:
  - Les classes, les constructeurs et les destructeurs
---

# RAII et pointeurs intelligents

C++ n’a pas de ramasse-miettes. Il a un mécanisme qui ne se limite pas à la mémoire : **les destructeurs s’exécutent à un moment connu**, quand un objet arrive en fin de portée. Ce guide montre comment s’appuyer dessus.

## Le problème

```cpp title="leaky.cpp" {5}
#include <stdexcept>

void process(std::size_t count) {
    int* data = new int[count];
    if (count > 1000) throw std::runtime_error("too many");
    // ... use data ...
    delete[] data;
}
```

Quand l’exception est levée, `delete[]` ne s’exécute jamais et la mémoire fuit. Vous pourriez ajouter un bloc `try` ici, et à chaque autre sortie, dans chaque fonction. Tôt ou tard, vous en oublierez un.

## L’idée

**Resource Acquisition Is Initialization** (l’acquisition d’une ressource est une initialisation) est un nom maladroit pour une règle simple :

> Liez chaque ressource à un objet. Acquérez-la dans le constructeur, libérez-la dans le destructeur.

Quand une portée se termine, que ce soit par un `return`, en atteignant l’accolade fermante ou à cause d’une exception, les destructeurs de ses objets locaux s’exécutent dans l’ordre inverse de leur construction. Vous n’avez plus à penser au nettoyage.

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

La bibliothèque standard suit partout la même règle : `std::vector` possède de la mémoire, `std::fstream` possède un fichier et `std::lock_guard` possède un verrou.

## Un seul propriétaire : `std::unique_ptr`

Un pointeur intelligent, c’est le RAII appliqué à la mémoire du tas. Faites de `unique_ptr` votre choix par défaut :

```cpp
#include <memory>

auto shape = std::make_unique<Circle>(2.0);
shape->draw();
// deleted here, when `shape` goes out of scope
```

Il ne peut pas être copié, car deux propriétaires supprimeraient le même objet. Il peut être **déplacé**, ce qui transfère la propriété :

```cpp
std::unique_ptr<Shape> make_shape();          // the caller becomes the owner

auto first = make_shape();
auto second = std::move(first);               // `first` is now null
```

Un `unique_ptr` a normalement la taille d’un pointeur brut et n’ajoute aucun travail à l’exécution.

## Plusieurs propriétaires : `std::shared_ptr`

Quand on ne peut vraiment pas savoir qui terminera en dernier, `shared_ptr` compte ses propriétaires. L’objet est supprimé avec le dernier d’entre eux.

```cpp
auto config = std::make_shared<Config>();
auto copy = config;                           // two owners now
std::cout << config.use_count();              // 2
```

Le compteur est mis à jour de façon atomique et occupe de la mémoire supplémentaire : ce n’est donc pas une amélioration gratuite de `unique_ptr`.

> [!WARNING]
> Deux objets qui détiennent un `shared_ptr` l’un vers l’autre se maintiennent mutuellement en vie pour toujours. Brisez le cycle en utilisant dans l’un des deux sens un `std::weak_ptr`, qui observe sans posséder.

## Aucune propriété : références et pointeurs bruts

Une fonction qui ne fait qu’*utiliser* un objet n’a pas besoin d’un pointeur intelligent :

```cpp
void render(const Shape& shape);              // must exist
void render(const Shape* shape);              // may be null
```

Les pointeurs bruts ne posent aucun problème en C++ moderne, tant qu’ils ne possèdent jamais rien.

## Choisir

```mermaid
flowchart TD
    A[Avez-vous vraiment besoin du tas ?] -- Non --> B[Utilisez une variable locale ou un conteneur]
    A -- Oui --> C[Un objet en est-il clairement le propriétaire ?]
    C -- Oui --> D[std::unique_ptr]
    C -- Non --> E[std::shared_ptr]
    E --> F[Les propriétaires pourraient-ils former un cycle ?]
    F -- Oui --> G[Faites de l’un des liens un std::weak_ptr]
```

## Le premier exemple, corrigé

```cpp title="fixed.cpp" {5}
#include <stdexcept>
#include <vector>

void process(std::size_t count) {
    std::vector<int> data(count);
    if (count > 1000) throw std::runtime_error("too many");
    // ... use data ...
}
```

Il n’y a ni `new`, ni `delete`, ni même de pointeur intelligent. La meilleure gestion des ressources est souvent un conteneur qui s’en charge déjà.

Envie de vous entraîner ? Essayez la [série d’exercices](../Practice-Problems/problems.md).
