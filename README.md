# NexusAI - AI-Powered Customer Support System

**NexusAI** is a modern, high-performance customer support desk web application built with React, Vite, Tailwind CSS, Supabase, and an Express AI backend powered by Groq LLMs.

---

## 🌟 Key Features

- **Public Ticket Submission**: Seamless customer portal to submit support requests (Name, Email, Message, Category, Priority).
- **Supabase Integration**: Direct real-time persistence to Supabase database and authentication for support agents.
- **Agent Dashboard**: Protected dashboard with search filtering, status management, and real-time category distribution analytics powered by Recharts.
- **AI Copilot (`/api/generate-response`)**: Express backend that uses LLMs (Groq API `llama-3.3-70b-versatile`) to generate automated draft replies, sentiment analysis, priority classification, and category suggestions.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- Supabase project credentials

### 2. Frontend Setup
```bash
npm install
npm run dev
```

### 3. Backend Setup
```bash
cd server
npm install
npm start
```

---

## 📄 Environment Configuration

### Frontend (`.env`)
```env
VITE_SUPABASE_URL=https://your-supabase-url.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### Backend (`server/.env`)
```env
PORT=5000
GROQ_API_KEY=your-groq-api-key
```
