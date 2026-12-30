---
translationOf: 307e9b37bd12
title: "Fundamentos de RAG: responde preguntas a partir de tus propios documentos"
description: Crea un pequeño programa que encuentra el texto adecuado antes de preguntarle a un LLM.
duration: 30 minutos
tags:
  - IA
  - RAG
prerequisites:
  - Python básico
---

# Fundamentos de RAG: responde preguntas a partir de tus propios documentos

## Qué vas a construir

Un pequeño programa en Python que responde preguntas sobre un archivo de texto. Preguntas «How much vacation do I get?» (¿cuántos días de vacaciones tengo?) y responde a partir de tu archivo en lugar de adivinar, aunque el archivo dice «paid leave» (permiso retribuido) y nunca «vacation» (vacaciones).

Un modelo de lenguaje grande (LLM) nunca ha visto tus documentos privados. La generación aumentada por recuperación (RAG, *retrieval-augmented generation*) lo resuelve en dos pasos: primero encuentra el texto que importa y luego se lo da al modelo junto con la pregunta.

```mermaid
flowchart LR
    Document[Documento] --> Chunks[Fragmentos] --> Search[Búsqueda]
    Question[Pregunta] --> Search --> Prompt[Prompt] --> LLM --> Answer[Respuesta]
```

## Antes de empezar

Necesitas Python 3.10 o posterior y [Ollama](https://ollama.com), que ejecuta modelos de IA en tu propio equipo. No hace falta ninguna clave de API. Los dos modelos suponen una descarga de unos 2,3 GB: `nomic-embed-text` encuentra el texto adecuado y `llama3.2` escribe la respuesta.

```bash
pip install scikit-learn ollama
ollama pull nomic-embed-text
ollama pull llama3.2
```

Guarda esto como `notes.txt`:

```text title="notes.txt"
Employees get 24 days of paid leave per year. Requests go to the team lead at least two weeks in advance.

The office is open from 8:00 to 19:00, Monday to Friday. Visitors must sign in at the front desk.

Laptops are replaced every four years. Report a broken laptop to the IT desk on the second floor.

Travel costs are refunded within 30 days. Keep every receipt and send it with the travel form.
```

## Paso 1: divide el documento en fragmentos

Un fragmento (*chunk*) es un trozo pequeño del documento. Dividimos el texto porque una pregunta suele necesitar solo uno o dos trozos. Enviarlo todo es más lento, cuesta más con un modelo de pago y puede esconder la frase útil entre muchas otras.

Aquí, cada párrafo se convierte en un fragmento. Crea `rag.py`:

```python title="rag.py"
from pathlib import Path

import ollama
from sklearn.metrics.pairwise import cosine_similarity


def split_into_chunks(text):
    return [part.strip() for part in text.split("\n\n") if part.strip()]
```

Nuestro archivo da cuatro fragmentos.

## Paso 2: encuentra los fragmentos más relevantes

Buscar la palabra «vacation» no encuentra nada en nuestro archivo. Hay que comparar significados, no palabras.

Un **embedding** es una lista de números que representa el significado de un texto. Un modelo de embeddings se entrena para que los textos con significados parecidos reciban números parecidos. El nuestro convierte cada texto en 768 números. Añade esto a `rag.py`:

```python title="rag.py"
def embed(texts):
    return ollama.embed(model="nomic-embed-text", input=texts)["embeddings"]


def find_chunks(question, chunks, count=2):
    chunk_vectors = embed([f"search_document: {chunk}" for chunk in chunks])
    question_vector = embed([f"search_query: {question}"])
    scores = cosine_similarity(question_vector, chunk_vectors)[0]
    ranked = sorted(zip(scores, chunks), reverse=True)
    return ranked[:count]
```

- `search_document:` y `search_query:` le indican a este modelo qué texto es un documento y cuál es una pregunta. Otros modelos de embeddings quizá no los necesiten.
- `cosine_similarity` compara dos listas de números. Cuanto más cerca de 1 está la puntuación, más parecidos son los significados.
- `count=2` se queda con los dos mejores fragmentos.

Para «When are travel costs refunded?» (¿cuándo se reembolsan los gastos de viaje?), el párrafo sobre los gastos de viaje obtiene 0,87. Los otros tres obtienen entre 0,53 y 0,56.

## Paso 3: dáselos al modelo

Ahora pon los fragmentos y la pregunta en un solo prompt. La instrucción de decir «I don't know» (no lo sé) es importante: sin ella, es más probable que el modelo se invente una respuesta.

```python title="rag.py"
def answer(question, chunks):
    found = find_chunks(question, chunks)
    context = "\n\n".join(chunk for _, chunk in found)
    prompt = f"""Answer the question using only the text below.
If the answer is not in the text, say "I don't know".

Text:
{context}

Question: {question}"""
    response = ollama.chat(
        model="llama3.2",
        messages=[{"role": "user", "content": prompt}],
        options={"temperature": 0},
    )
    return response["message"]["content"]


if __name__ == "__main__":
    chunks = split_into_chunks(Path("notes.txt").read_text(encoding="utf-8"))
    print(answer("How much vacation do I get?", chunks))
```

Una temperatura de 0 hace que el modelo elija sus palabras más probables, así que la respuesta cambia menos de una ejecución a otra.

Ejecútalo:

```bash
python rag.py
```

La respuesta debería decir que tienes 24 días de permiso retribuido al año. Las palabras exactas pueden variar en tu equipo.

## Cuando algo sale mal

**El mejor fragmento no queda en primer lugar.** Para «How much vacation do I get?», los párrafos sobre el permiso retribuido y sobre los gastos de viaje obtienen ambos alrededor de 0,64. Por eso nos quedamos con dos fragmentos. Con `count=1`, el programa puede perderse la respuesta.

**La búsqueda siempre encuentra algo.** Pregunta «What is the wifi password?» (¿cuál es la contraseña del wifi?) y aun así obtienes dos fragmentos, aunque el archivo nunca la menciona. El mejor obtiene solo 0,47. Aquí el prompt tiene que hacer su trabajo, y el modelo debería responder «I don't know».

**Los fragmentos no tienen el tamaño adecuado.** Un fragmento muy corto puede perder su contexto. Uno muy largo mezcla varios temas, lo que hace más difícil encontrarlo.

> [!WARNING]
> El prompt reduce las respuestas inventadas, pero no las evita. Cuando una respuesta sea incorrecta, imprime primero los fragmentos. Si falta el texto correcto, corrige la búsqueda. Si está, corrige el prompt.

## Siguientes pasos

- Guarda los embeddings de los fragmentos en un archivo o en una base de datos vectorial. Este programa los vuelve a calcular con cada pregunta, lo que es lento para un documento largo.
- Escribe diez preguntas con respuestas conocidas y cuenta cuántas veces se encuentra el fragmento correcto. Así sabrás si un cambio ayuda de verdad.
