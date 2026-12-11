import math
from pathlib import Path

from dotenv import load_dotenv
from google import genai

load_dotenv()
client = genai.Client()
FILE = Path(__file__).parent / "questions.txt"
saved = []  # (question, numbers) pairs


def embed(texts):
    """Turns each text into a list of numbers that captures its meaning."""
    result = client.models.embed_content(
        model="gemini-embedding-001", contents=texts
    )
    return [e.values for e in result.embeddings]


def similarity(a, b):
    """A higher value means the two texts are closer in meaning."""
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))


def search(query, count=3):
    if not saved:
        lines = FILE.read_text(encoding="utf-8").splitlines()
        questions = [line.strip() for line in lines if line.strip()]
        saved.extend(zip(questions, embed(questions)))
    wanted = embed([query])[0]
    ranked = sorted(saved, key=lambda s: similarity(wanted, s[1]), reverse=True)
    return [question for question, _ in ranked[:count]]


if __name__ == "__main__":
    for question in search("Java developer with OOP and collections"):
        print(question)