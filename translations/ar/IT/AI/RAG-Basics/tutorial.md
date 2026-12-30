---
translationOf: 307e9b37bd12
title: "أساسيات RAG: الإجابة عن الأسئلة من مستنداتك الخاصة"
description: ابنِ برنامجًا صغيرًا يجد النص المناسب قبل أن يسأل نموذجًا لغويًا كبيرًا (LLM).
duration: 30 دقيقة
tags:
  - الذكاء الاصطناعي
  - RAG
prerequisites:
  - أساسيات Python
---

# أساسيات RAG: الإجابة عن الأسئلة من مستنداتك الخاصة

## ما الذي ستبنيه

برنامج Python صغير يجيب عن أسئلة حول ملف نصي. تسأل «How much vacation do I get?» (كم يومًا من الإجازة أحصل عليه؟)، فيجيب من ملفك بدلًا من التخمين، مع أن الملف يقول «paid leave» (إجازة مدفوعة الأجر) ولا يقول «vacation» (عطلة) أبدًا.

لم يرَ النموذج اللغوي الكبير (LLM) مستنداتك الخاصة قط. ويحلّ التوليد المعزز بالاسترجاع (retrieval-augmented generation، أو RAG) هذه المشكلة في خطوتين: أولًا العثور على النص المهم، ثم إعطاؤه للنموذج مع السؤال.

```mermaid
flowchart LR
    Document[المستند] --> Chunks[المقاطع] --> Search[البحث]
    Question[السؤال] --> Search --> Prompt[الموجه] --> LLM --> Answer[الإجابة]
```

## قبل أن تبدأ

تحتاج إلى Python 3.10 أو أحدث، وإلى [Ollama](https://ollama.com)، الذي يشغّل نماذج الذكاء الاصطناعي على حاسوبك. لا حاجة إلى مفتاح API. يبلغ حجم تنزيل النموذجين نحو 2.3 غيغابايت: `nomic-embed-text` يجد النص المناسب، و`llama3.2` يكتب الإجابة.

```bash
pip install scikit-learn ollama
ollama pull nomic-embed-text
ollama pull llama3.2
```

احفظ هذا باسم `notes.txt`:

```text title="notes.txt"
Employees get 24 days of paid leave per year. Requests go to the team lead at least two weeks in advance.

The office is open from 8:00 to 19:00, Monday to Friday. Visitors must sign in at the front desk.

Laptops are replaced every four years. Report a broken laptop to the IT desk on the second floor.

Travel costs are refunded within 30 days. Keep every receipt and send it with the travel form.
```

## الخطوة 1: تقسيم المستند إلى مقاطع

المقطع (chunk) جزء صغير من المستند. نقسّم النص لأن السؤال لا يحتاج عادةً إلا إلى جزء أو جزأين منه. إرسال كل شيء أبطأ، ويكلّف أكثر مع نموذج مدفوع، وقد يضيّع الجملة المفيدة بين جمل كثيرة.

هنا تصبح كل فقرة مقطعًا. أنشئ `rag.py`:

```python title="rag.py"
from pathlib import Path

import ollama
from sklearn.metrics.pairwise import cosine_similarity


def split_into_chunks(text):
    return [part.strip() for part in text.split("\n\n") if part.strip()]
```

يعطي ملفنا أربعة مقاطع.

## الخطوة 2: العثور على أنسب المقاطع

البحث عن كلمة «vacation» لا يجد شيئًا في ملفنا. علينا أن نقارن المعاني، لا الكلمات.

**التضمين** (embedding) قائمة من الأعداد تمثّل معنى نص ما. يُدرَّب نموذج التضمين بحيث تحصل النصوص المتقاربة في المعنى على أعداد متقاربة. ونموذجنا يحوّل كل نص إلى 768 عددًا. أضف هذا إلى `rag.py`:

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

- يخبر `search_document:` و`search_query:` هذا النموذج أي نص هو مستند وأيها سؤال. قد لا تحتاج إليهما نماذج تضمين أخرى.
- تقارن `cosine_similarity` بين قائمتين من الأعداد. كلما اقتربت النتيجة من 1، تقارب المعنيان أكثر.
- يحتفظ `count=2` بأفضل مقطعين.

بالنسبة إلى «When are travel costs refunded?» (متى تُسترد تكاليف السفر؟)، تحصل الفقرة الخاصة بتكاليف السفر على 0.87، وتحصل الفقرات الثلاث الأخرى على ما بين 0.53 و0.56.

## الخطوة 3: إعطاؤها للنموذج

ضع الآن المقاطع والسؤال في موجه (prompt) واحد. التعليمة التي تطلب قول «I don't know» (لا أعرف) مهمة: من دونها يزداد احتمال أن يختلق النموذج إجابة.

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

تجعل درجة الحرارة (temperature) 0 النموذجَ يختار أرجح الكلمات، فتتغير الإجابة أقل من تشغيل إلى آخر.

شغّله:

```bash
python rag.py
```

ينبغي أن تقول الإجابة إنك تحصل على 24 يومًا من الإجازة مدفوعة الأجر في السنة. قد تختلف الكلمات نفسها على حاسوبك.

## عندما يحدث خطأ

**أفضل مقطع ليس في المرتبة الأولى.** بالنسبة إلى «How much vacation do I get?»، تحصل الفقرتان الخاصتان بالإجازة مدفوعة الأجر وبتكاليف السفر كلتاهما على نحو 0.64. لهذا نحتفظ بمقطعين. ومع `count=1` قد يفوّت البرنامج الإجابة.

**البحث يجد شيئًا دائمًا.** اسأل «What is the wifi password?» (ما كلمة مرور الواي فاي؟) وستحصل مع ذلك على مقطعين، مع أن الملف لا يذكرها أبدًا. ولا يحصل أفضلهما إلا على 0.47. هنا على الموجه أن يؤدي عمله، وينبغي أن يجيب النموذج «I don't know».

**حجم المقاطع غير مناسب.** قد يفقد المقطع القصير جدًا سياقه. أما المقطع الطويل جدًا فيخلط عدة مواضيع، فيصعب العثور عليه.

> [!WARNING]
> يقلل الموجه من الإجابات المختلقة، لكنه لا يمنعها. عندما تكون الإجابة خاطئة، اطبع المقاطع أولًا. إذا كان النص الصحيح غائبًا، فأصلح البحث. وإذا كان موجودًا، فأصلح الموجه.

## إلى أين بعد ذلك

- احفظ تضمينات المقاطع في ملف أو في قاعدة بيانات متجهات (vector database). فهذا البرنامج يحسبها من جديد مع كل سؤال، وهذا بطيء مع مستند طويل.
- اكتب عشرة أسئلة تعرف إجاباتها، وعُدّ كم مرة يُعثر على المقطع الصحيح. عندها تعرف هل يساعد تغيير ما حقًا.
