# Backend

Express server that serves the frontend and proxies `/api/chat` to the Anthropic API.

## Local development

```bash
cd backend
npm install
cp .env.example .env
# edit .env and paste your ANTHROPIC_API_KEY (from https://console.anthropic.com)
npm run dev
```

Then open <http://localhost:3000>. The frontend is served from `../frontend`, and the
chatbot in the Ask Me window will hit `/api/chat` on the same origin (no CORS needed).

## Deploy

The backend is a plain Node + Express app. It runs on any host that supports Node 18+:

- **Render** — point a new Web Service at this repo, set the root directory to `backend`,
  build command `npm install`, start command `npm start`, and add `ANTHROPIC_API_KEY` as
  a secret env var.
- **Railway / Fly.io / Cyclic** — same recipe.
- **Vercel** — works too, but Vercel's preferred pattern is serverless functions; you
  can keep this Express app or move `/api/chat` into `api/chat.js`.

Whichever host you pick, the deployed URL becomes your portfolio URL — the server
serves both the static frontend and the chat API.

## How the chatbot knowledge base works

The prompt lives in `server.js` as `WILLIAM_INFO` and `SYSTEM_PROMPT`. Edit those
strings to update what the chatbot knows about you. You can also swap the model
by setting `CLAUDE_MODEL` in `.env`.

## Endpoints

- `POST /api/chat` — body: `{ messages: [{role, content}, ...] }`, returns `{ text }`
- `GET  /api/health` — returns `{ ok: true, model: '...' }`
