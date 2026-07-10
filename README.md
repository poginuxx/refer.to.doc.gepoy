# NeuroReferral — Neurology Referral Message Formatter

A mobile-first static web app for medical residents to fill out structured neurology referral forms and generate clean plain-text messages for Viber or Messenger.

## Features

- **New Referral** — 6-step form: Patient info, Assessment, History, Vital Signs, Physical Exam, Labs & Plans
- **Patient Update** — 4-step form: Patient & Event, Vital Signs, Neuro Exam, Results & Plans
- Live message preview that updates as you type across all steps
- One-tap copy to clipboard
- Inline validation — blocks next step if required fields are empty
- GCS auto-sum from E/V/M components
- No backend, no database, no authentication — runs entirely in the browser

## Run Locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

## Build for Production

```bash
npm run build
```

Output goes to `dist/`. Preview the production build with:

```bash
npm run preview
```

## Deploy to Vercel

1. Push this repo to GitHub.
2. Go to vercel.com → **New Project** → import your repo.
3. Framework preset will be detected as **Vite** automatically.
4. Click **Deploy**. Done.

Or via CLI:

```bash
npm install -g vercel
vercel
```

## Deploy to Netlify

1. Push this repo to GitHub.
2. Go to netlify.com → **Add new site** → **Import from Git**.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Click **Deploy site**.

Or drag-and-drop the `dist/` folder into app.netlify.com/drop for an instant deploy.

## Tech Stack

- React + Vite
- Tailwind CSS v4 (via @tailwindcss/vite)
- No external UI library dependencies
