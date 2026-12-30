---
translationOf: 307e9b37bd12
title: "Les bases du RAG : répondre aux questions à partir de vos propres documents"
description: Créez un petit programme qui trouve le bon texte avant d’interroger un LLM.
duration: 30 minutes
tags:
  - IA
  - RAG
prerequisites:
  - Bases de Python
---

# Les bases du RAG : répondre aux questions à partir de vos propres documents

## Ce que vous allez construire

Un petit programme Python qui répond à des questions sur un fichier texte. Vous demandez « How much vacation do I get? » (combien de jours de congé ai-je ?), et il répond à partir de votre fichier au lieu de deviner, même si le fichier parle de « paid leave » (congés payés) et jamais de « vacation » (vacances).

Un grand modèle de langage (LLM) n’a jamais vu vos documents privés. La génération augmentée par récupération (RAG, *retrieval-augmented generation*) règle ce problème en deux temps : d’abord trouver le texte qui compte, puis le donner au modèle avec la question.

```mermaid
flowchart LR
    Document[Document] --> Chunks[Morceaux] --> Search[Recherche]
    Question[Question] --> Search --> Prompt[Prompt] --> LLM --> Answer[Réponse]
```

## Avant de commencer

Il vous faut Python 3.10 ou plus récent, et [Ollama](https://ollama.com), qui fait tourner des modèles d’IA sur votre propre ordinateur. Aucune clé d’API n’est nécessaire. Les deux modèles représentent un téléchargement d’environ 2,3 Go : `nomic-embed-text` trouve le bon texte, et `llama3.2` rédige la réponse.

```bash
pip install scikit-learn ollama
ollama pull nomic-embed-text
ollama pull llama3.2
```

Enregistrez ceci sous le nom `notes.txt` :

```text title="notes.txt"
Employees get 24 days of paid leave per year. Requests go to the team lead at least two weeks in advance.

The office is open from 8:00 to 19:00, Monday to Friday. Visitors must sign in at the front desk.

Laptops are replaced every four years. Report a broken laptop to the IT desk on the second floor.

Travel costs are refunded within 30 days. Keep every receipt and send it with the travel form.
```

## Étape 1 : découper le document en morceaux

Un morceau (*chunk*) est un petit bout du document. On découpe le texte parce qu’une question n’a en général besoin que d’un ou deux de ces bouts. Tout envoyer est plus lent, coûte plus cher avec un modèle payant, et peut noyer la phrase utile parmi beaucoup d’autres.

Ici, chaque paragraphe devient un morceau. Créez `rag.py` :

```python title="rag.py"
from pathlib import Path

import ollama
from sklearn.metrics.pairwise import cosine_similarity


def split_into_chunks(text):
    return [part.strip() for part in text.split("\n\n") if part.strip()]
```

Notre fichier donne quatre morceaux.

## Étape 2 : trouver les morceaux les plus pertinents

Chercher le mot « vacation » ne donne rien dans notre fichier. Il faut comparer des sens, pas des mots.

Un **embedding** est une liste de nombres qui représente le sens d’un texte. Un modèle d’embedding est entraîné pour que des textes de sens proche reçoivent des nombres proches. Le nôtre transforme chaque texte en 768 nombres. Ajoutez ceci à `rag.py` :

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

- `search_document:` et `search_query:` indiquent à ce modèle quel texte est un document et lequel est une question. D’autres modèles d’embedding n’en ont pas forcément besoin.
- `cosine_similarity` compare deux listes de nombres. Plus le score est proche de 1, plus les sens sont proches.
- `count=2` garde les deux meilleurs morceaux.

Pour « When are travel costs refunded? » (quand les frais de déplacement sont-ils remboursés ?), le paragraphe sur les frais de déplacement obtient 0,87. Les trois autres obtiennent entre 0,53 et 0,56.

## Étape 3 : les donner au modèle

Mettez maintenant les morceaux et la question dans un seul prompt. La consigne de répondre « I don't know » (je ne sais pas) compte : sans elle, le modèle risque davantage d’inventer une réponse.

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

Une température de 0 fait choisir au modèle ses mots les plus probables, si bien que la réponse varie moins d’une exécution à l’autre.

Lancez-le :

```bash
python rag.py
```

La réponse devrait dire que vous avez 24 jours de congés payés par an. Les mots exacts peuvent varier sur votre ordinateur.

## Quand ça se passe mal

**Le meilleur morceau n’arrive pas en tête.** Pour « How much vacation do I get? », les paragraphes sur les congés payés et sur les frais de déplacement obtiennent tous les deux environ 0,64. C’est pour cela qu’on garde deux morceaux. Avec `count=1`, le programme peut passer à côté de la réponse.

**La recherche trouve toujours quelque chose.** Demandez « What is the wifi password? » (quel est le mot de passe du wifi ?) et vous obtenez quand même deux morceaux, alors que le fichier n’en parle jamais. Le meilleur n’obtient que 0,47. C’est là que le prompt doit faire son travail, et le modèle devrait répondre « I don't know ».

**Les morceaux n’ont pas la bonne taille.** Un morceau très court peut perdre son contexte. Un morceau très long mélange plusieurs sujets, ce qui le rend plus difficile à trouver.

> [!WARNING]
> Le prompt réduit les réponses inventées, mais ne les empêche pas. Quand une réponse est fausse, affichez d’abord les morceaux. Si le bon texte manque, corrigez la recherche. S’il est là, corrigez le prompt.

## Pour aller plus loin

- Enregistrez les embeddings des morceaux dans un fichier ou dans une base de données vectorielle. Ce programme les recalcule à chaque question, ce qui est lent pour un long document.
- Écrivez dix questions dont vous connaissez la réponse, et comptez combien de fois le bon morceau est trouvé. Vous saurez alors si une modification aide vraiment.
