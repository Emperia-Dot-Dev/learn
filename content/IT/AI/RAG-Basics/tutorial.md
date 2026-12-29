---
title: "RAG basics: answer questions from your own documents"
description: Build a small program that finds the right text before it asks an LLM.
author: Mohamed Yahya Dahouathi
level: Beginner
duration: 30 minutes
license: CC BY 4.0
tags:
  - AI
  - RAG
prerequisites:
  - Basic Python
---

# RAG basics: answer questions from your own documents

## What you will build

A small Python program that answers questions about a text file. You ask "How much vacation do I get?", and it answers from your file instead of guessing, even though the file says "paid leave" and never "vacation".

A large language model (LLM) has never seen your private documents. Retrieval-augmented generation (RAG) solves this in two moves: first find the text that matters, then give it to the model with the question.

```mermaid
flowchart LR
    Document --> Chunks --> Search
    Question --> Search --> Prompt --> LLM --> Answer
```

## Before you start

You need Python 3.10 or later and [Ollama](https://ollama.com), which runs AI models on your own computer. No API key is needed. The two models are a download of about 2.3 GB: `nomic-embed-text` finds the right text, and `llama3.2` writes the answer.

```bash
pip install scikit-learn ollama
ollama pull nomic-embed-text
ollama pull llama3.2
```

Save this as `notes.txt`:

```text title="notes.txt"
Employees get 24 days of paid leave per year. Requests go to the team lead at least two weeks in advance.

The office is open from 8:00 to 19:00, Monday to Friday. Visitors must sign in at the front desk.

Laptops are replaced every four years. Report a broken laptop to the IT desk on the second floor.

Travel costs are refunded within 30 days. Keep every receipt and send it with the travel form.
```

## Step 1: Split the document into chunks

A chunk is a small piece of the document. We split the text because a question usually needs only one or two pieces of it. Sending everything is slower, costs more with a paid model, and can hide the useful sentence among many others.

Here, each paragraph becomes one chunk. Create `rag.py`:

```python title="rag.py"
from pathlib import Path

import ollama
from sklearn.metrics.pairwise import cosine_similarity


def split_into_chunks(text):
    return [part.strip() for part in text.split("\n\n") if part.strip()]
```

Our file gives four chunks.

## Step 2: Find the most relevant chunks

A search for the word "vacation" finds nothing in our file. We need to compare meanings, not words.

An **embedding** is a list of numbers that represents the meaning of a text. An embedding model is trained so that texts with similar meanings get similar numbers. Ours turns every text into 768 numbers. Add this to `rag.py`:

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

- `search_document:` and `search_query:` tell this model which text is a document and which is a question. Other embedding models may not need them.
- `cosine_similarity` compares two lists of numbers. The closer the score is to 1, the closer the meanings.
- `count=2` keeps the two best chunks.

For "When are travel costs refunded?", the paragraph about travel costs scores 0.87. The other three score between 0.53 and 0.56.

## Step 3: Give them to the model

Now put the chunks and the question into one prompt. The instruction to say "I don't know" matters: without it, the model is more likely to invent an answer.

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

A temperature of 0 makes the model choose its most likely words, so the answer changes less from one run to the next.

Run it:

```bash
python rag.py
```

The answer should say that you get 24 days of paid leave per year. The exact words may differ on your computer.

## When it goes wrong

**The best chunk is not in first place.** For "How much vacation do I get?", the paragraphs about paid leave and travel costs both score about 0.64. That is why we keep two chunks. With `count=1`, the program can miss the answer.

**The search always finds something.** Ask "What is the wifi password?" and you still get two chunks, although the file never mentions it. The best one scores only 0.47. Here the prompt has to do its job, and the model should answer "I don't know".

**The chunks have the wrong size.** A very short chunk can lose its context. A very long one mixes several subjects, which makes it harder to find.

> [!WARNING]
> The prompt reduces invented answers, but does not prevent them. When an answer is wrong, print the chunks first. If the right text is missing, fix the search. If it is there, fix the prompt.

## Where to go from here

- Save the chunk embeddings in a file or a vector database. This program computes them again for every question, which is slow for a long document.
- Write ten questions with known answers, and count how often the right chunk is found. Then you can tell whether a change really helps.
