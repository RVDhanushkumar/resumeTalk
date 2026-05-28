import express from 'express';
import multer from 'multer';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { Resume } from '../models/Resume.js';
import { Message } from '../models/Message.js';
import {
  uploadResumeToLLM,
  askLLM,
  deleteResumeFromLLM,
} from '../services/llmClient.js';

const router = express.Router();

// Configure multer: keep files in memory (not on disk) since we forward immediately
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
});

// All resume routes require auth
router.use(requireAuth);

// --- POST /resumes ---
router.post('/', upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded (field name: "file")' });
  }

  // Basic file-type check (FastAPI also checks, but failing fast is friendlier)
  const lower = req.file.originalname.toLowerCase();
  if (!lower.endsWith('.pdf') && !lower.endsWith('.docx')) {
    return res.status(400).json({ error: 'Only PDF and DOCX files are allowed' });
  }

  try {
    // Forward to FastAPI
    const llmResult = await uploadResumeToLLM(req.file.buffer, req.file.originalname);

    // Store metadata in MongoDB
    const resume = await Resume.create({
      userId: req.user.id,
      filename: req.file.originalname,
      llmResumeId: llmResult.resume_id,
      chunkCount: llmResult.chunk_count,
    });

    res.status(201).json({
      id: resume._id,
      filename: resume.filename,
      chunkCount: resume.chunkCount,
      createdAt: resume.createdAt,
    });
  } catch (err) {
    // If FastAPI rejected the file, forward its error message
    if (err.response) {
      return res.status(err.response.status).json({
        error: err.response.data?.detail || 'LLM service rejected the file',
      });
    }
    throw err; // unknown error — let the global handler return 500
  }
});

// --- GET /resumes ---
router.get('/', async (req, res) => {
  const resumes = await Resume.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .select('filename chunkCount createdAt');
  res.json({ 
    resumes: resumes.map((r) => ({
      id: r._id,
      filename: r.filename,
      chunkCount: r.chunkCount,
      createdAt: r.createdAt,
    })),
   });
});

// --- POST /resumes/:id/ask ---
const askSchema = z.object({
  question: z.string().min(1).max(2000),
});

router.post('/:id/ask', async (req, res) => {
  const parsed = askSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  // Find the resume AND check ownership in one query
  const resume = await Resume.findOne({
    _id: req.params.id,
    userId: req.user.id,
  });
  if (!resume) {
    return res.status(404).json({ error: 'Resume not found' });
  }

  try {
    const { answer, used_chunks } = await askLLM(
      resume.llmResumeId,
      parsed.data.question
    );

    // Persist both sides of the exchange
    await Message.create({
      resumeId: resume._id,
      role: 'user',
      content: parsed.data.question,
    });
    const assistantMessage = await Message.create({
      resumeId: resume._id,
      role: 'assistant',
      content: answer,
    });

    res.json({
      messageId: assistantMessage._id,
      answer,
      usedChunks: used_chunks,
      createdAt: assistantMessage.createdAt,
    });
  } catch (err) {
    if (err.response) {
      return res.status(err.response.status).json({
        error: err.response.data?.detail || 'LLM service error',
      });
    }
    throw err;
  }
});

// --- GET /resumes/:id/messages ---
router.get('/:id/messages', async (req, res) => {
  const resume = await Resume.findOne({
    _id: req.params.id,
    userId: req.user.id,
  });
  if (!resume) {
    return res.status(404).json({ error: 'Resume not found' });
  }

  const messages = await Message.find({ resumeId: resume._id })
    .sort({ createdAt: 1 })
    .select('role content createdAt');

  res.json({ 
    messages: messages.map((m) => ({
      id: m._id,
      role: m.role,
      content: m.content,
      createdAt: m.createdAt,
    })),
   });
});

// --- DELETE /resumes/:id ---
router.delete('/:id', async (req, res) => {
  const resume = await Resume.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.id,
  });
  if (!resume) {
    return res.status(404).json({ error: 'Resume not found' });
  }

  // Clean up MongoDB messages
  await Message.deleteMany({ resumeId: resume._id });

  // Best-effort cleanup of LLM service
  await deleteResumeFromLLM(resume.llmResumeId);

  res.json({ status: 'deleted' });
});

export default router;