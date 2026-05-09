# CodeLens AI — Intelligent Code Review Tool

> An AI-powered code review platform built with Next.js, Node.js, MongoDB, and Claude AI.

![CodeLens Demo](https://via.placeholder.com/900x500/0a0a0d/a78bfa?text=CodeLens+AI+Demo)

## Features

- **AI Code Review** — Analyzes bugs, security vulnerabilities, performance issues, and best practices
- **Quality Score** — 0–100 score for every submission
- **10 Languages** — JavaScript, TypeScript, Python, Java, Go, Rust, C++, C#, PHP, Ruby
- **Monaco Editor** — VS Code's editor built into the browser
- **Review History** — Full history saved per user in MongoDB
- **JWT Auth** — Secure register/login with bcrypt password hashing
- **Rate Limiting** — Prevents API abuse

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Code Editor | Monaco Editor |
| Backend | Node.js + Express + TypeScript |
| Database | MongoDB + Mongoose |
| AI | Anthropic Claude API |
| Auth | JWT + bcrypt |
| Deployment | Vercel (frontend) + Railway (backend) + MongoDB Atlas (DB) |

## Project Structure

```
ai-code-reviewer/
├── backend/
│   ├── src/
│   │   ├── index.ts          # Express app entry
│   │   ├── models/
│   │   │   ├── User.ts       # User schema
│   │   │   └── Review.ts     # Review schema
│   │   ├── routes/
│   │   │   ├── auth.ts       # Register, login, /me
│   │   │   └── reviews.ts    # CRUD for reviews
│   │   ├── middleware/
│   │   │   └── auth.ts       # JWT middleware
│   │   └── services/
│   │       ├── db.ts         # MongoDB connection
│   │       └── claude.ts     # Claude AI integration
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── page.tsx           # Landing page
    │   │   ├── auth/page.tsx      # Login / Register
    │   │   ├── dashboard/page.tsx # Review history
    │   │   └── review/
    │   │       ├── page.tsx       # New review editor
    │   │       └── [id]/page.tsx  # Review results
    │   ├── hooks/useAuth.tsx      # Auth context
    │   ├── lib/api.ts             # Axios client
    │   └── types/index.ts         # TypeScript types
    ├── package.json
    └── tsconfig.json
```

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Sign in |
| GET | `/api/auth/me` | Get current user |

### Reviews (all require JWT)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/reviews` | Submit code for review |
| GET | `/api/reviews` | List user's reviews |
| GET | `/api/reviews/:id` | Get single review |
| DELETE | `/api/reviews/:id` | Delete review |

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)
- Anthropic API key

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGODB_URI, JWT_SECRET, ANTHROPIC_API_KEY, FRONTEND_URL
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.local.example .env.local
# Set NEXT_PUBLIC_API_URL=http://51.20.56.158/api
npm run dev
```

### 3. Open the app
Visit `http://51.20.56.158`

---

## Deployment

### Backend → Railway
1. Push backend to GitHub
2. New project on [railway.app](https://railway.app) → Deploy from GitHub
3. Add environment variables in Railway dashboard
4. Railway auto-detects Node.js and runs `npm start`

### Frontend → Vercel
1. Push frontend to GitHub
2. Import on [vercel.com](https://vercel.com)
3. Set `NEXT_PUBLIC_API_URL` to your Railway backend URL
4. Deploy

### Database → MongoDB Atlas
1. Create free M0 cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Whitelist `0.0.0.0/0` for Railway/Vercel IPs
3. Get connection string and set as `MONGODB_URI`

---

## Design Decisions

- **Structured AI output** — Claude is prompted to return strict JSON so the frontend can render categorized feedback, not a blob of text
- **Review stored in MongoDB** — enables history, dashboard, and future analytics
- **Monaco editor** — production-quality editor that matches developer expectations
- **Rate limiting at two levels** — global (100/15min) and per-endpoint (5/min for review)
- **JWT stored in localStorage** — simple for portfolio; production would use httpOnly cookies

## License
MIT
