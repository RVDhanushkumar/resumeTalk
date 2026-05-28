import uuid
from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel

from app.parser import extract_text
from app.chunker import chunk_text
from app.embeddings import embed_text, embed_batch
from app.vectorstore import add_chunks, search, delete_resume
from app.llm import generate, build_rag_prompt

app = FastAPI(title="Resume QA - LLM Service")

# ---------- Models ----------

class UploadResponse(BaseModel):
    resume_id: str
    filename: str
    chunk_count: int

class AskRequest(BaseModel):
    resume_id: str
    question: str

class AskResponse(BaseModel):
    answer: str
    used_chunks: list[str]  # for transparency — see what the LLM saw

# ---------- Endpoints ----------

@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/upload", response_model=UploadResponse)
async def upload(file: UploadFile = File(...)):
    contents = await file.read()
    filename = file.filename or "unknown"

    # 1. Extract text
    try:
        text = extract_text(filename, contents)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    if not text.strip():
        raise HTTPException(
            status_code=422,
            detail="No text could be extracted. Is this a scanned PDF?",
        )

    # 2. Chunk
    chunks = chunk_text(text)

    # 3. Embed each chunk
    embeddings = await embed_batch(chunks)

    # 4. Generate a unique ID and store in ChromaDB
    resume_id = str(uuid.uuid4())
    add_chunks(resume_id, chunks, embeddings)

    return UploadResponse(
        resume_id=resume_id,
        filename=filename,
        chunk_count=len(chunks),
    )


@app.post("/ask", response_model=AskResponse)
async def ask(request: AskRequest):
    # 1. Embed the question
    query_vec = await embed_text(request.question)

    # 2. Retrieve relevant chunks
    relevant_chunks = search(request.resume_id, query_vec, top_k=4)

    if not relevant_chunks:
        raise HTTPException(
            status_code=404,
            detail=f"No data found for resume_id {request.resume_id}. Was it uploaded?",
        )

    # 3. Build prompt and call LLM
    prompt = build_rag_prompt(request.question, relevant_chunks)
    answer = await generate(prompt)

    return AskResponse(answer=answer, used_chunks=relevant_chunks)


@app.delete("/resume/{resume_id}")
def delete(resume_id: str):
    delete_resume(resume_id)
    return {"status": "deleted"}