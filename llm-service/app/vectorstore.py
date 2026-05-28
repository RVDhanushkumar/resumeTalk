import chromadb
from chromadb.config import Settings

# Create a persistent client — stores data in ./chroma_data/ on disk
_client = chromadb.PersistentClient(
    path="./chroma_data",
    settings=Settings(anonymized_telemetry=False),
)


def get_collection(resume_id: str):
    """
    Get (or create) a Chroma collection for one resume.
    Each resume gets its own collection — clean tenant isolation.
    """
    return _client.get_or_create_collection(name=f"resume_{resume_id}")


def add_chunks(
    resume_id: str,
    chunks: list[str],
    embeddings: list[list[float]],
):
    """Store chunks + their embeddings for a given resume."""
    collection = get_collection(resume_id)
    collection.add(
        ids=[f"{resume_id}_chunk_{i}" for i in range(len(chunks))],
        documents=chunks,
        embeddings=embeddings,
    )


def search(
    resume_id: str,
    query_embedding: list[float],
    top_k: int = 4,
) -> list[str]:
    """Find the top_k most similar chunks for a query."""
    collection = get_collection(resume_id)
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
    )
    # results["documents"] is a list of lists (one list per query). We sent 1 query.
    return results["documents"][0]


def delete_resume(resume_id: str):
    """Remove a resume's collection entirely (for cleanup later)."""
    try:
        _client.delete_collection(name=f"resume_{resume_id}")
    except Exception:
        pass  # already gone