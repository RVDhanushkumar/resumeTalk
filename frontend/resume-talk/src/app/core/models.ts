export interface User {
  id: string;
  email: string;
  name?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Resume {
  id: string;
  filename: string;
  chunkCount: number;
  createdAt: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface AskResponse {
  messageId: string;
  answer: string;
  usedChunks: string[];
  createdAt: string;
}