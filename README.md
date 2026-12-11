# AI Knowledge Assistant – Frontend

Premium dark-blue React (Vite) UI for an AI knowledge-base chatbot.
It covers chat, knowledge-base statistics and document upload, and every backend call goes through one service layer that you configure.

## Quick start

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev              # http://localhost:5173
npm run build            # production build -> dist/
```

## Connecting your backend

**You only need to edit `.env`.** No component code needs to change.

| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | Backend base URL, e.g. `http://localhost:8000` |
| `VITE_CHAT_ENDPOINT` | Chat route (POST, JSON) |
| `VITE_KB_STATS_ENDPOINT` | Knowledge-base statistics route (GET) |
| `VITE_UPLOAD_ENDPOINT` | Upload route (POST, multipart/form-data) |
| `VITE_DOCUMENTS_ENDPOINT` | *Optional* document-list route (GET). Leave empty to hide the list |
| `VITE_CHAT_QUESTION_FIELD` | JSON field name for the question (default `question`) |
| `VITE_UPLOAD_FILE_FIELD` | Form-data field name for the file (default `file`) |
| `VITE_ACCEPTED_FILE_TYPES` | e.g. `.pdf,.docx,.txt` |
| `VITE_MAX_UPLOAD_MB` | Client-side size limit (0 = none) |

> The default paths in `.env.example` are **placeholders**. Replace them with your real backend routes.
> Restart `npm run dev` after editing `.env`.

Your backend must allow CORS from the frontend origin (e.g. `http://localhost:5173`).
If it needs an auth header, add it in the interceptor in `src/services/api.js`.

### How responses are read

Each service has a small normaliser that **only reads** what your backend returns. It never fabricates data.
If your field names differ, add them to the key lists in the service file.

- **Chat** (`src/services/chatService.js`)
  - Answer is read from `answer` / `response` / `result` / `output` / `reply` / `text` / `message` / `content`.
  - Sources are read from `sources` / `source_documents` / `references` / `citations` / `documents` / `context`. Each source can be a string or an object, with `metadata` supported (LangChain-style).
  - Page numbers come from `page` / `page_number` / `pages`.
  - Links come from `url` / `link` / `source_url`. Relative URLs (`/files/...`) are prefixed with the base URL and made clickable.
  - If there is no answer field, an error is shown. Nothing is made up.
- **Stats** (`src/services/knowledgeBaseService.js`)
  - Maps `total_documents`, `total_pages`, `total_flowcharts`, `total_queries` (and common variants).
  - Any value the backend doesn't provide is shown as "— · not provided".
- **Upload** (`src/services/documentService.js`)
  - Sends `FormData` with real upload progress.
  - Success is shown only on HTTP 2xx, and not when the body contains `success:false` or `status:"error"`.
  - After a successful upload, stats and the document list are refreshed.

## Structure

```
src/
  config.js                 # env-driven endpoint/field config
  services/                 # api.js (axios + errors), chat, knowledgeBase, document
  components/               # Sidebar, KnowledgeBaseStats, ChatWindow, ChatMessage, ChatInput,
                            # WelcomeScreen, LoadingIndicator, AiAvatar, UploadModal, DocumentUpload, Toast
  styles/                   # global, dashboard, chatbot, upload
  App.jsx, main.jsx
```
