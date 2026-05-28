import httpx

OLLAMA_URL = "http://localhost:11434"
EMBEDDING_MODEL = "nomic-embed-text"


async def embed_text(text: str) -> list[float]:
    """Get an embedding vector for a single text from Ollama."""
    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.post(
            f"{OLLAMA_URL}/api/embeddings",
            json={"model": EMBEDDING_MODEL, "prompt": text},
        )
        response.raise_for_status()
        data = response.json()
    return data["embedding"]


async def embed_batch(texts: list[str]) -> list[list[float]]:
    """Embed multiple texts. Ollama doesn't natively batch, so we loop."""
    return [await embed_text(t) for t in texts]