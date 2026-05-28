import httpx

OLLAMA_URL = "http://localhost:11434"
CHAT_MODEL = "llama3.2:3b"


async def generate(prompt: str) -> str:
    """Send a prompt to the LLM and return the text response."""
    async with httpx.AsyncClient(timeout=120.0) as client:
        response = await client.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model": CHAT_MODEL,
                "prompt": prompt,
                "stream": False,
            },
        )
        response.raise_for_status()
        data = response.json()
    return data["response"]


def build_rag_prompt(question: str, context_chunks: list[str]) -> str:
    """Build the prompt sent to the LLM using retrieved chunks as context."""
    context = "\n\n---\n\n".join(context_chunks)
    return f"""You are a helpful assistant answering questions about a person's resume.
Use only the information in the context below. If the answer isn't in the context, say "I can only assist with questions about the resume and I don't have that information."

Context:
{context}

Question: {question}

Answer:"""