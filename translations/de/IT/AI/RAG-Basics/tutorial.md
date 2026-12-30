---
translationOf: 307e9b37bd12
title: "RAG-Grundlagen: Fragen aus deinen eigenen Dokumenten beantworten"
description: Baue ein kleines Programm, das den passenden Text findet, bevor es ein LLM fragt.
duration: 30 Minuten
tags:
  - KI
  - RAG
prerequisites:
  - Grundkenntnisse in Python
---

# RAG-Grundlagen: Fragen aus deinen eigenen Dokumenten beantworten

## Was du baust

Ein kleines Python-Programm, das Fragen zu einer Textdatei beantwortet. Du fragst „How much vacation do I get?“ (Wie viel Urlaub bekomme ich?), und es antwortet aus deiner Datei, statt zu raten, obwohl dort nur „paid leave“ (bezahlte Freistellung) steht und nie „vacation“ (Urlaub).

Ein großes Sprachmodell (LLM) hat deine privaten Dokumente nie gesehen. Retrieval-Augmented Generation (RAG) löst das in zwei Schritten: erst den Text finden, auf den es ankommt, dann ihn dem Modell zusammen mit der Frage geben.

```mermaid
flowchart LR
    Document[Dokument] --> Chunks[Abschnitte] --> Search[Suche]
    Question[Frage] --> Search --> Prompt[Prompt] --> LLM --> Answer[Antwort]
```

## Bevor du anfängst

Du brauchst Python 3.10 oder neuer und [Ollama](https://ollama.com), das KI-Modelle auf deinem eigenen Computer ausführt. Ein API-Schlüssel ist nicht nötig. Die beiden Modelle sind zusammen ein Download von etwa 2,3 GB: `nomic-embed-text` findet den passenden Text, und `llama3.2` schreibt die Antwort.

```bash
pip install scikit-learn ollama
ollama pull nomic-embed-text
ollama pull llama3.2
```

Speichere das als `notes.txt`:

```text title="notes.txt"
Employees get 24 days of paid leave per year. Requests go to the team lead at least two weeks in advance.

The office is open from 8:00 to 19:00, Monday to Friday. Visitors must sign in at the front desk.

Laptops are replaced every four years. Report a broken laptop to the IT desk on the second floor.

Travel costs are refunded within 30 days. Keep every receipt and send it with the travel form.
```

## Schritt 1: Das Dokument in Abschnitte teilen

Ein Abschnitt (Chunk) ist ein kleines Stück des Dokuments. Wir teilen den Text, weil eine Frage meist nur ein oder zwei Stücke davon braucht. Alles zu schicken ist langsamer, kostet mit einem kostenpflichtigen Modell mehr und kann den nützlichen Satz zwischen vielen anderen verstecken.

Hier wird jeder Absatz zu einem Abschnitt. Lege `rag.py` an:

```python title="rag.py"
from pathlib import Path

import ollama
from sklearn.metrics.pairwise import cosine_similarity


def split_into_chunks(text):
    return [part.strip() for part in text.split("\n\n") if part.strip()]
```

Unsere Datei ergibt vier Abschnitte.

## Schritt 2: Die passendsten Abschnitte finden

Eine Suche nach dem Wort „vacation“ findet in unserer Datei nichts. Wir müssen Bedeutungen vergleichen, nicht Wörter.

Ein **Embedding** ist eine Liste von Zahlen, die die Bedeutung eines Textes darstellt. Ein Embedding-Modell ist so trainiert, dass Texte mit ähnlicher Bedeutung ähnliche Zahlen bekommen. Unseres macht aus jedem Text 768 Zahlen. Füge das zu `rag.py` hinzu:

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

- `search_document:` und `search_query:` sagen diesem Modell, welcher Text ein Dokument und welcher eine Frage ist. Andere Embedding-Modelle brauchen sie vielleicht nicht.
- `cosine_similarity` vergleicht zwei Zahlenlisten. Je näher der Wert an 1 liegt, desto ähnlicher sind die Bedeutungen.
- `count=2` behält die zwei besten Abschnitte.

Für „When are travel costs refunded?“ (Wann werden Reisekosten erstattet?) erreicht der Absatz über Reisekosten 0,87. Die anderen drei liegen zwischen 0,53 und 0,56.

## Schritt 3: Sie dem Modell geben

Jetzt kommen die Abschnitte und die Frage in einen einzigen Prompt. Die Anweisung, „I don't know“ (Ich weiß es nicht) zu sagen, ist wichtig: Ohne sie erfindet das Modell eher eine Antwort.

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

Eine Temperatur von 0 lässt das Modell seine wahrscheinlichsten Wörter wählen, sodass sich die Antwort von einem Lauf zum nächsten weniger ändert.

Starte es:

```bash
python rag.py
```

Die Antwort sollte sagen, dass du 24 Tage bezahlten Urlaub pro Jahr bekommst. Der genaue Wortlaut kann auf deinem Computer anders sein.

## Wenn etwas schiefgeht

**Der beste Abschnitt steht nicht an erster Stelle.** Für „How much vacation do I get?“ erreichen die Absätze über bezahlten Urlaub und über Reisekosten beide etwa 0,64. Deshalb behalten wir zwei Abschnitte. Mit `count=1` kann das Programm die Antwort verpassen.

**Die Suche findet immer etwas.** Frag „What is the wifi password?“ (Wie lautet das WLAN-Passwort?), und du bekommst trotzdem zwei Abschnitte, obwohl die Datei es nie erwähnt. Der beste erreicht nur 0,47. Hier muss der Prompt seine Aufgabe erfüllen, und das Modell sollte „I don't know“ antworten.

**Die Abschnitte haben die falsche Größe.** Ein sehr kurzer Abschnitt kann seinen Zusammenhang verlieren. Ein sehr langer mischt mehrere Themen und ist dadurch schwerer zu finden.

> [!WARNING]
> Der Prompt verringert erfundene Antworten, verhindert sie aber nicht. Wenn eine Antwort falsch ist, gib zuerst die Abschnitte aus. Fehlt der richtige Text, verbessere die Suche. Ist er da, verbessere den Prompt.

## Wie es weitergeht

- Speichere die Embeddings der Abschnitte in einer Datei oder einer Vektordatenbank. Dieses Programm berechnet sie bei jeder Frage neu, was bei einem langen Dokument langsam ist.
- Schreibe zehn Fragen mit bekannten Antworten und zähle, wie oft der richtige Abschnitt gefunden wird. Dann erkennst du, ob eine Änderung wirklich hilft.
