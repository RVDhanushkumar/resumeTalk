# 📄 ResumeTalk

An end-to-end AI-powered resume assistant that enables users to have human-like conversations with their resumes. The application leverages local LLM inference using Ollama and Llama 3.2, combined with vector embeddings and semantic retrieval, to deliver accurate, context-aware responses while maintaining complete data privacy. Built with Angular, Node.js, and modern AI engineering workflows.

---
## Demo:



https://github.com/user-attachments/assets/3f0fdc8b-6a56-48f8-befe-b8ba534eedd7



---

## ✨ Features

- **Resume Upload** — Upload PDF or text resumes via a simple UI
- **Chat Interface** — Ask questions about your resume in plain English
- **Local LLM** — Fully offline inference via [Ollama](https://ollama.com) running `llama3.2:3b`
- **Semantic Search** — Resume content is chunked, embedded, and stored in a vector store for context-aware retrieval
- **JWT Auth** — Register, log in, and manage your own resumes securely
- **Angular Frontend** — Responsive SPA with dedicated pages for login, signup, resume management, and chat

---

## 🏗️ Architecture

```
┌─────────────────┐        ┌──────────────────┐        ┌─────────────────────┐
│   Angular SPA   │──────▶│   API Gateway    │──────▶ │    LLM Service      │
│  (port 4200)    │        │   Node/Express   │        │  FastAPI + Ollama   │
│                 │◀──────│   (port 3000)    │◀────── │    (port 8000)      │
└─────────────────┘        └──────────────────┘        └─────────────────────┘
                                    │                            │
                                    │                     ┌──────▼──────┐
                                    │                     │  Vector     │
                                    │                     │  Store +    │
                                    │                     │  Embeddings │
                                    │                     └─────────────┘
                              ┌─────▼─────┐
                              │  User DB  │
                              │  MongoDB  │
                              └───────────┘
```

| Service | Tech | Port |
|---|---|---|
| `frontend` | Angular 17+ | 4200 |
| `api-gateway` | Node.js / Express | 3000 |
| `llm-service` | Python / FastAPI | 8000 |
| LLM | Ollama (`llama3.2:3b`) | 11434 |

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version |
|---|---|
| Node.js | ≥ 18 |
| Python | ≥ 3.10 |
| Angular CLI | ≥ 17 |
| [Ollama](https://ollama.com/download) | latest |

---

### 1. Clone the Repository

```bash
git clone https://github.com/RVDhanushKumar/resumeTalk.git
cd resumealk
```

---

### 2. Start Ollama and Pull the Model

```bash
# Start the Ollama server (runs on http://localhost:11434)
ollama serve

# In a separate terminal, pull the model
ollama pull llama3.2:3b
```

---

### 3. LLM Service (Python / FastAPI)

```bash
cd llm-service

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the service
uvicorn main:app --reload --port 8000
```

The LLM service handles:
- Parsing uploaded resumes (`parser.py`)
- Chunking content into segments (`chunker.py`)
- Generating embeddings (`embeddings.py`)
- Storing and querying the vector store (`vectorstore.py`)
- Calling Ollama for chat completions (`llm.py`)

---

### 4. API Gateway (Node.js / Express)

```bash
cd api-gateway

# Install dependencies
npm install

# Create a .env file
cp .env.example .env
```

Edit `.env`:

```env
PORT=3000
JWT_SECRET=your_super_secret_key
LLM_SERVICE_URL=http://localhost:8000
```

```bash
# Start the server
npm start

# Or for development with hot reload
npm run dev
```

---

### 5. Frontend (Angular)

```bash
cd frontend/resume-talk

# Install dependencies
npm install

# Start the dev server
ng serve
```

Open your browser at **http://localhost:4200**.

---

## 📁 Project Structure

```
resume-talk/
├── api-gateway/                  # Express REST API & auth
│   └── src/
│       ├── middleware/auth.js     # JWT verification middleware
│       ├── routes/
│       │   ├── auth.js           # POST /auth/register, /auth/login
│       │   ├── me.js             # GET /me (current user)
│       │   └── resumes.js        # Resume upload & retrieval
│       ├── services/llmClient.js # HTTP client for LLM service
│       └── utils/jwt.js          # JWT sign/verify helpers
│
├── frontend/resume-talk/         # Angular SPA
│   └── src/app/
│       ├── core/
│       │   ├── api.service.ts    # Centralised HTTP calls
│       │   ├── auth.guard.ts     # Route protection
│       │   ├── auth.interceptor.ts # Attaches JWT to requests
│       │   ├── auth.service.ts   # Login/signup/token management
│       │   └── models.ts         # Shared TypeScript interfaces
│       └── pages/
│           ├── chat/             # Chat with your resume
│           ├── home/             # Landing page
│           ├── login/            # Login page
│           ├── resumes/          # Upload & manage resumes
│           └── signup/           # Registration page
│
└── llm-service/                  # FastAPI + Ollama integration
    └── app/
        ├── chunker.py            # Splits resume text into chunks
        ├── embeddings.py         # Generates vector embeddings
        ├── llm.py                # Ollama chat interface
        ├── parser.py             # PDF/text resume parsing
        └── vectorstore.py        # Semantic similarity search
```

---

## 🔌 API Overview

### Auth

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Create a new account |
| `POST` | `/auth/login` | Log in, returns JWT |
| `GET` | `/me` | Get current user info |

### Resumes

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/resumes` | Upload a resume (multipart/form-data) |
| `GET` | `/resumes` | List all resumes for the current user |
| `GET` | `/resumes/:id` | Get a specific resume |

### Chat

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/resumes/:id/chat` | Send a message, get an LLM response |

All protected routes require an `Authorization: Bearer <token>` header.

---

## 💬 Example Usage

1. **Sign up** at `http://localhost:4200/signup`
2. **Upload** your resume on the Resumes page
3. Navigate to **Chat** and start asking questions:

```
You: What programming languages do I know?
Bot: Based on your resume, you have experience with Python, TypeScript, and JavaScript...

You: Summarise my work experience in 3 bullet points.
Bot: ...
```

---

## ⚙️ Environment Variables

### `api-gateway/.env`

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | API Gateway port |
| `JWT_SECRET` | — | Secret for signing JWTs (required) |
| `LLM_SERVICE_URL` | `http://localhost:8000` | URL of the LLM service |

### `frontend/resume-talk/src/environments/environment.ts`

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000'
};
```

---

## 🧠 How the RAG Pipeline Works

```
Resume Upload
     │
     ▼
┌─────────────┐     ┌──────────────┐     ┌──────────────────┐
│  parser.py  │────▶│  chunker.py  │────▶│  embeddings.py   │
│ Extract raw │     │ Split into   │     │ Embed each chunk │
│    text     │     │ ~500 token   │     │ (local model)    │
│             │     │   chunks     │     │                  │
└─────────────┘     └──────────────┘     └────────┬─────────┘
                                                   │
                                                   ▼
                                         ┌──────────────────┐
                                         │  vectorstore.py  │
                                         │ Store embeddings │
                                         └─────────────────-┘

User Question
     │
     ▼
┌────────────────┐     ┌──────────────────┐     ┌─────────────┐
│ Embed question │────▶│ Top-k similarity │────▶│   llm.py    │
│                │     │     search       │     │ Ollama chat │
│                │     │                  │     │  + context  │
└────────────────┘     └──────────────────┘     └─────────────┘
```

---

## 🛠️ Development Tips

**Run all services at once** (requires `concurrently`):

```bash
npm install -g concurrently
concurrently \
  "cd api-gateway && npm run dev" \
  "cd llm-service && uvicorn main:app --reload --port 8000" \
  "cd frontend/resume-talk && ng serve"
```

**Changing the model:** swap `llama3.2:3b` for any model available in Ollama — update the model name in `llm-service/app/llm.py` and pull the new model with `ollama pull <model-name>`.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request
