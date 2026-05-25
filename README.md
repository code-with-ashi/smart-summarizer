# ✦ Smart Summarizer

An AI-powered text summarizer built with React + Vite + Claude API.
Supports 5 summary styles and 3 length options. Secure backend proxy keeps your API key hidden.

---

## Project Structure

```
smart-summarizer/
├── api/
│   └── summarize.js      ← Serverless function (backend proxy, hides API key)
├── src/
│   ├── App.jsx           ← Main React component (all UI)
│   └── main.jsx          ← React entry point
├── index.html            ← HTML shell
├── package.json          ← Dependencies
├── vite.config.js        ← Vite build config
├── vercel.json           ← Vercel routing config
├── .env.example          ← Example env variables
└── .gitignore
```

---

## How It Works

```
Browser (React)
    ↓  POST /api/summarize  (your text, mode, length)
Vercel Serverless Function  ← API key lives here safely
    ↓  POST /v1/messages
Anthropic Claude API
    ↓  Summary text
Browser displays result
```

Your API key is **never** sent to the browser. It only lives in Vercel's environment variables.

---

## Local Development

### 1. Install dependencies
```bash
npm install
```

### 2. Add your API key
```bash
cp .env.example .env.local
# Edit .env.local and add your Anthropic API key
```

Get your API key from: https://console.anthropic.com

### 3. Run locally
```bash
npm run dev
```

Open http://localhost:5173

> Note: To test the `/api/summarize` serverless function locally, use the Vercel CLI:
> ```bash
> npm install -g vercel
> vercel dev
> ```

---

## Deploy to Vercel (Free)

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/smart-summarizer.git
git push -u origin main
```

### Step 2 — Deploy on Vercel
1. Go to https://vercel.com and sign in with GitHub
2. Click **"Add New Project"**
3. Import your `smart-summarizer` repository
4. Click **Deploy** (Vercel auto-detects Vite)

### Step 3 — Add your API key
1. In Vercel dashboard → your project → **Settings → Environment Variables**
2. Add:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** `sk-ant-...` (your key from console.anthropic.com)
3. Click **Save**
4. Go to **Deployments** → **Redeploy**

Your app is now live at `https://your-project.vercel.app` 🎉

---

## Get a Free Anthropic API Key

1. Go to https://console.anthropic.com
2. Sign up for free
3. Go to **API Keys** → **Create Key**
4. Copy and paste into Vercel env variables

Free credits are included on signup — enough for hundreds of summaries.

---

## Features

- **5 Summary Modes:** Key Points, TL;DR, ELI5, Academic, Tweet
- **3 Lengths:** Short, Medium, Detailed
- **History:** Last 5 summaries saved in session
- **Stats:** Word count, compression percentage
- **Secure:** API key never exposed to browser

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Vanilla CSS (no UI library) |
| Backend | Vercel Serverless Functions |
| AI | Anthropic Claude (claude-sonnet-4) |
| Hosting | Vercel (free tier) |
