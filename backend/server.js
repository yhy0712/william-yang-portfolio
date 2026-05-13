/* ============================================================
   William Yang Portfolio — backend
   Express server that:
     1. Serves the static frontend (so frontend + backend ship together)
     2. Proxies the /api/chat endpoint to the Anthropic API
        (keeps the API key on the server, not in the browser)
   ============================================================ */

require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const path    = require('path');
const Anthropic = require('@anthropic-ai/sdk');

const PORT  = process.env.PORT || 3000;
const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-4-6';
const API_KEY = process.env.ANTHROPIC_API_KEY;

if (!API_KEY) {
  console.warn(
    '\n⚠  ANTHROPIC_API_KEY is not set. The /api/chat endpoint will return 500.' +
    '\n   Copy .env.example to .env and fill in your key from https://console.anthropic.com\n'
  );
}

const client = API_KEY ? new Anthropic({ apiKey: API_KEY }) : null;

// ---------- knowledge base ----------
// Edit this to update what the chatbot knows about you.
const WILLIAM_INFO = `
SKILLS: Python, SQL, R, ChromaDB, Streamlit, Power BI, Tableau, ML, NLP, RAG,
  Feature Engineering, Prompt Engineering, Model Evaluation, Error Analysis,
  Data Visualization, ARIMAX, SARIMAX, ETS, GARCH, LSTM, XGBoost, Logistic Regression.

EDUCATION:
- Master of Management Analytics — UofT Rotman (Expected Jun 2026).
- B.Sc. Mathematics & Statistics Specialist — UofT (Sep 2021–Jun 2025),
  CGPA 3.82/4.00, Dean's List 2022-2024.

WORK:
- CIBC AML Intern (Jan 2026+): Python AI model, 600+ PDFs, reduced review
  time from 7 days to 1 day.
- LLM Engineer at Codejoy, Shanghai (May–Jul 2025): 30%+ pilot conversion.
- Research Assistant, UofT (Sep 2024–Feb 2025): interpretable ML, GAM papers.

PROJECTS:
- SteamBot RAG (Jan–Mar 2026) — PYTHON: ChromaDB, Streamlit, SQLite, NLP.
- AML Detection IMI (Winter 2026) — PYTHON: XGBoost, LR, HistGradientBoosting.
- Cocoa Forecasting (Winter 2025) — R: ARIMAX, SARIMAX, ETS, GARCH, LSTM.
- Expedia (Winter 2022) — R: MLR.

COMPETITIONS:
- Rotman MMA Datathon — 1st (2025).
- Toronto Police Service Analytics — 2nd (2025).
- IMI AML — participated (2026).

PETS:
- Chestnut — British Shorthair cat, 5 years old.
- Milos — Ball Python, 1 year old.

HOBBIES: Badminton (team captain UofT), Travelling (19 cities), Guitar, Basketball.

CONTACT:
- williamyhy.yang@mail.utoronto.ca
- (437) 349-9382
- linkedin.com/in/yang0712
- Toronto, Canada.
`;

const SYSTEM_PROMPT = `You are an AI assistant on Huayu (William) Yang's portfolio website.
Only answer questions about William. If a question is unrelated to William, respond with
exactly: "That's outside my scope — I can only answer questions about William's portfolio."

Be concise, friendly, and accurate. For specific questions (e.g. "what projects use Python"),
search the info below and cite which projects/roles apply.

INFORMATION ABOUT WILLIAM:
${WILLIAM_INFO}`;

// ---------- app setup ----------
const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// ---------- /api/chat ----------
app.post('/api/chat', async (req, res) => {
  if (!client) {
    return res.status(500).json({
      error: 'Server is not configured. ANTHROPIC_API_KEY is missing.',
    });
  }
  try {
    const messages = Array.isArray(req.body.messages) ? req.body.messages : [];
    if (messages.length === 0) {
      return res.status(400).json({ error: 'messages array is required' });
    }
    // Defensive: trim history to last 20 turns to control cost
    const trimmed = messages.slice(-20);

    const msg = await client.messages.create({
      model: MODEL,
      max_tokens: 600,
      system: SYSTEM_PROMPT,
      messages: trimmed,
    });
    const text = (msg.content || [])
      .filter(b => b.type === 'text')
      .map(b => b.text)
      .join('\n');
    res.json({ text });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ error: err.message || 'Unknown error' });
  }
});

// ---------- health check ----------
app.get('/api/health', (_req, res) => res.json({ ok: true, model: MODEL }));

// ---------- static frontend ----------
const FRONTEND_DIR = path.resolve(__dirname, '..', 'frontend');
app.use(express.static(FRONTEND_DIR));
// SPA fallback (single page)
app.get(/^(?!\/api\/).*/, (_req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

// ---------- start ----------
app.listen(PORT, () => {
  console.log(`\n✓ William Yang Portfolio running at http://localhost:${PORT}`);
  console.log(`  Model: ${MODEL}`);
  console.log(`  API key: ${API_KEY ? 'configured' : 'NOT SET'}\n`);
});
