# 🌿 Kiwi — Your AI Bird Companion

A full-stack app featuring Kiwi, an AI companion bird for people who feel lonely. Kiwi talks, remembers you, chirps, and tracks your mood over time.

---

## Project Structure

```
kiwi-app/
├── backend/        ← Node.js + Express + PostgreSQL API
└── frontend/       ← React web app
```

---

## Setup

### 1. PostgreSQL Database

Install PostgreSQL and create a database:

```bash
createdb kiwi_db
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env and fill in your values:
#   DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/kiwi_db
#   ANTHROPIC_API_KEY=sk-ant-...
#   JWT_SECRET=any-random-string-here

npm install
npm run dev
# Runs on http://localhost:3001
```

The backend auto-creates all database tables on first run.

### 3. Frontend

```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
```

Open http://localhost:3000 — sign up for an account and start talking to Kiwi!

---

## Features

- **AI Chat** — Kiwi has a real brain powered by Claude. She talks, comforts, and celebrates with you.
- **Persistent Memory** — Kiwi remembers your name, likes, feelings, and life details across every session.
- **Chirping Sounds** — Each mood has a unique bird chirp pattern using the Web Audio API.
- **Animations** — Kiwi hops, floats music notes, and changes color with your mood.
- **Daily Check-in** — Log how you feel each day with an optional note.
- **Mood History** — See all your past check-ins and emotional trends.
- **User Accounts** — Secure login so your data and memories are saved forever.

---

## Environment Variables

### Backend `.env`

| Variable | Description |
|---|---|
| `PORT` | Server port (default 3001) |
| `DATABASE_URL` | PostgreSQL connection string |
| `ANTHROPIC_API_KEY` | Your Anthropic API key |
| `JWT_SECRET` | Secret for signing auth tokens |
| `FRONTEND_URL` | Frontend URL for CORS (default http://localhost:3000) |

---

## Deploying

### Backend
Deploy to **Railway**, **Render**, or **Fly.io** — they all support Node.js + PostgreSQL.

### Frontend
Deploy to **Vercel** or **Netlify**. Set the `REACT_APP_API_URL` or update the proxy in `package.json` to point to your backend URL.

---

## Mobile App (Next Step)

To make this a mobile app, convert the frontend to **React Native** using Expo:
```bash
npx create-expo-app kiwi-mobile
```
The backend stays the same — just update the API base URL.

---

Made with 🌿 and lots of chirps.
