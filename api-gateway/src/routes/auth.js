import express from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { User } from '../models/User.js';
import { signToken } from '../utils/jwt.js';

const router = express.Router();

// --- Validation schemas ---

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// --- POST /auth/signup ---

router.post('/signup', async (req, res) => {
  // Validate input
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const { email, password, name } = parsed.data;

  // Check for duplicate
  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  // Hash the password
  const passwordHash = await bcrypt.hash(password, 10);

  // Create the user
  const user = await User.create({ email, passwordHash, name });

  // Issue a token so the user is immediately logged in
  const token = signToken({ userId: user._id.toString() });

  res.status(201).json({
    token,
    user: { id: user._id, email: user.email, name: user.name },
  });
});

// --- POST /auth/login ---

router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid input' });
  }
  const { email, password } = parsed.data;

  const user = await User.findOne({ email });
  if (!user) {
    // Note: deliberately the same error as wrong-password.
    // Different errors would leak which emails are registered.
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = signToken({ userId: user._id.toString() });

  res.json({
    token,
    user: { id: user._id, email: user.email, name: user.name },
  });
});

export default router;