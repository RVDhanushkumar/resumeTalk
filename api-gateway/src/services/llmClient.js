import axios from 'axios';
import FormData from 'form-data';

const LLM_URL = process.env.LLM_SERVICE_URL || 'http://localhost:8000';

// Use a shared axios instance with sensible timeout
const client = axios.create({
  baseURL: LLM_URL,
  timeout: 120000, // 2 minutes — LLM responses can be slow
});

export async function uploadResumeToLLM(fileBuffer, filename) {
  const form = new FormData();
  form.append('file', fileBuffer, { filename });

  const response = await client.post('/upload', form, {
    headers: form.getHeaders(),
  });

  // FastAPI returns { resume_id, filename, chunk_count }
  return response.data;
}

export async function askLLM(llmResumeId, question) {
  const response = await client.post('/ask', {
    resume_id: llmResumeId,
    question,
  });
  // FastAPI returns { answer, used_chunks }
  return response.data;
}

export async function deleteResumeFromLLM(llmResumeId) {
  try {
    await client.delete(`/resume/${llmResumeId}`);
  } catch (err) {
    // Log but don't fail — best effort cleanup
    console.error(`Failed to delete LLM resume ${llmResumeId}:`, err.message);
  }
}