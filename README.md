<div align="center">

# 🌐 AI Language Translator

**Minimal, fast, and modern English-to-Hindi, Japanese & Marathi AI translation studio built with React and Node.js.**

[![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![OpenAI](https://img.shields.io/badge/AI-OpenAI%20API-412991?style=for-the-badge&logo=openai&logoColor=white)](https://platform.openai.com/)

</div>

---

## ✨ Features

- **Multi-Language AI Translation** — Translate English into **Hindi (`हिन्दी`)**, **Japanese (`日本語`)**, and **Marathi (`मराठी`)** with native script typography (`Noto Sans Devanagari` & `Noto Sans JP`).
- **Tone Control** — Switch effortlessly between **Natural**, **Formal**, and **Casual** translation tones.
- **Voice Playback & One-Click Copy** — Listen to translations using the browser's Web Speech API (`hi-IN`, `ja-JP`, `mr-IN`) or copy output to your clipboard instantly.
- **Quick Prompts & Recent History** — Test with sample sentences and revisit up to 5 recent translations with language and tone tags.
- **Zero-Bloat Architecture** — Minimal codebase using Node's built-in `fetch` and `--env-file-if-exists` (no heavy AI SDK dependencies).
- **Flexible API Key Handling** — Reads `OPENAI_API_KEY` from `backend/.env` or accepts an optional key directly in the UI if not configured on the server.

---

## 🗣️ Supported Languages

| Source | Target Language | Native Script | Speech Locale |
| :--- | :--- | :--- | :--- |
| English (`EN`) | **Hindi** (`HI`) | हिन्दी (Devanagari) | `hi-IN` |
| English (`EN`) | **Japanese** (`JA`) | 日本語 (Kanji & Kana) | `ja-JP` |
| English (`EN`) | **Marathi** (`MR`) | मराठी (Devanagari) | `mr-IN` |

---

## 📁 Project Structure

```text
├── backend/
│   ├── .env.example      # Environment variable template
│   ├── package.json      # Express + CORS minimal setup
│   └── server.js         # /api/health and /api/translate endpoints
├── frontend/
│   ├── index.html        # Google Fonts (Inter, Noto Sans Devanagari, Noto Sans JP)
│   ├── vite.config.js    # Vite dev proxy (/api -> localhost:3001)
│   └── src/
│       ├── App.jsx       # Translator UI, tone selector, speech, and history
│       ├── App.css       # Modern glassmorphic styling
│       └── main.jsx      # React entry point
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/shubhamnagare83/Lang_translator.git
cd Lang_translator
```

### 2. Configure the backend

Create `backend/.env` from the example template and add your OpenAI API key:

```bash
cp backend/.env.example backend/.env
```

On Windows PowerShell:

```powershell
Copy-Item backend\.env.example backend\.env
```

Edit `backend/.env`:

```env
OPENAI_API_KEY=sk-your-openai-api-key
PORT=3001
```

> **Note:** `OPENAI_MODEL` is optional and defaults to `gpt-4o-mini`. If `OPENAI_API_KEY` is omitted from `backend/.env`, the UI automatically shows an input field where you can paste your key.

### 3. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 4. Run the app

Open two terminals:

**Terminal 1 — Backend (`http://localhost:3001`):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`):**
```bash
cd frontend
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser (press `Ctrl + Enter` to translate quickly).

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server status, `hasServerKey` boolean, and supported languages. |
| `POST` | `/api/translate` | Accepts `{ text, targetLang, tone, apiKey? }` and returns `{ translation, targetLang }`. |

<details>
<summary>Example <code>POST /api/translate</code> request</summary>

```json
{
  "text": "Hello, how are you doing today?",
  "targetLang": "japanese",
  "tone": "formal"
}
```
*(Supported `tone` values: `"natural"`, `"formal"`, `"casual"` — defaults to `"natural"`.)*

</details>
