# William Yang Portfolio

An interactive desktop-style portfolio for **Huayu (William) Yang** — Master of Management
Analytics candidate at the University of Toronto, Rotman School of Management.

Click a folder to open a window. Drag folders, drag windows, hover the travel map,
chat with an AI that knows the resume.

## Project structure

```
William Yang Portfolio/
├── frontend/                 ← static site, deploys to anything (GitHub Pages, Vercel, Netlify…)
│   ├── index.html
│   ├── css/styles.css
│   ├── js/
│   │   ├── config.js         ← endpoint + Formspree ID + asset paths
│   │   ├── main.js           ← entry point + global handlers
│   │   ├── desktop.js        ← windows, draggable folders, dock
│   │   └── widgets.js        ← travel map, chat, contact form, PDFs, pets
│   └── assets/
│       ├── images/           ← drop shanghai.jpg, toronto.jpg, chestnut.jpg, milos.jpg here
│       └── pdfs/             ← drop resume.pdf, cocoa.pdf, expedia.pdf here
└── backend/                  ← Node + Express server
    ├── server.js             ← serves frontend + proxies /api/chat to Anthropic
    ├── package.json
    └── .env.example          ← copy to .env and add ANTHROPIC_API_KEY
```

## Quick start (local development)

```bash
cd backend
npm install
cp .env.example .env
# edit .env to add your ANTHROPIC_API_KEY
npm run dev
```

Open <http://localhost:3000>. The backend serves the frontend from `../frontend` and
exposes `/api/chat` for the Q&A chatbot.

## Adding your content

1. **Photos** — drop `shanghai.jpg`, `toronto.jpg`, `chestnut.jpg`, `milos.jpg` into
   `frontend/assets/images/`. See that folder's README for accepted filenames.
2. **PDFs** — drop `resume.pdf`, `cocoa.pdf`, `expedia.pdf` into `frontend/assets/pdfs/`.
3. **Contact form** — sign up at <https://formspree.io>, create a form, and paste the
   form ID into `FORMSPREE_ID` in `frontend/js/config.js`.
4. **Chatbot knowledge** — edit `WILLIAM_INFO` in `backend/server.js`.

## Deployment

This is a Node + Express app. The deployed URL serves both the static frontend and the
chat API.

### Option A — Render (recommended, free tier)

1. Push this repo to GitHub.
2. On <https://render.com>, create a new **Web Service** pointed at your repo.
3. Settings:
   - **Root directory:** `backend`
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Environment variable:** `ANTHROPIC_API_KEY = sk-ant-...`
4. Deploy. Your portfolio is live at the Render URL.

### Option B — Railway / Fly.io / Cyclic

Same recipe — point them at this repo with `backend/` as the root.

### Option C — Vercel

Works out of the box. For Vercel's preferred serverless pattern, you can move
`/api/chat` into `api/chat.js` later, but the Express app deploys as-is.

### Option D — Frontend-only on GitHub Pages

If you don't need the chatbot, you can host `frontend/` on GitHub Pages directly.
The Ask Me window will show a connection error but the rest of the site works.

## Pushing to GitHub

```bash
cd "William Yang Portfolio"
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/william-yang-portfolio.git
git push -u origin main
```

The `.gitignore` already excludes `node_modules/` and `.env`, so your secrets stay safe.

## Tech

- Vanilla HTML/CSS/JS — no build step
- D3 + TopoJSON for the travel map
- PDF.js for in-browser PDF rendering (with watermark)
- Express + `@anthropic-ai/sdk` for the chat proxy

## License

MIT — see [`LICENSE`](./LICENSE).
