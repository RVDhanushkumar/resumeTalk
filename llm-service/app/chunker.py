def chunk_text(text: str, chunk_size: int = 500, overlap: int = 50) -> list[str]:
    """
    Split text into overlapping chunks of approximately `chunk_size` characters.
    
    Overlap means consecutive chunks share some text, so a sentence that
    falls on a chunk boundary isn't split in a way that loses context.
    """
    # Normalize whitespace first
    text = " ".join(text.split())
    
    if len(text) <= chunk_size:
        return [text]
    
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunk = text[start:end]
        chunks.append(chunk)
        start += chunk_size - overlap  # step forward, but keep some overlap
    
    return chunks