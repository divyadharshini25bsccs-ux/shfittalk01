# SelfTalkShift

> **Think differently. See clearly. Grow gradually.**

## Project Submission Details

- **Chest Number:** `[INSERT YOUR CHEST NUMBER]`
- **App Domain:** Mental Wellness / Cognitive Behavioural Therapy (CBT) — Full-Stack Web Application
- **App End User:** Individuals seeking a calm, private self-reflection tool to recognise unhelpful automatic thoughts, explore cognitive distortions, and practise balanced thinking (students, working professionals, and everyday wellness users).
- **App Outcome (Features):**
  - Secure account system with HTTP-only JWT cookie authentication, bcrypt password hashing, and password reset.
  - Interactive **7-step CBT cognitive reframing engine** (thought capture, emotions + 1–10 intensity, 12 thinking traps with "None of these" option, adaptive CBT questions, realistic balanced alternative thought, before/after check-in, and private record saving).
  - Modular AI integration (`gemini` / `openai` / `anthropic`) with a built-in **rule-based CBT fallback** so core features never depend on an external API.
  - Deterministic mental health **safety screening** with crisis-support resources.
  - Personal **Thought Journal** (search, date/trap/emotion filters, pagination, view, edit, delete with confirmation).
  - Educational **Thinking Traps Library** covering all 12 cognitive distortions.
  - **Progress Analytics** dashboard powered by real MongoDB aggregations and Recharts.
  - **Profile & Privacy Controls** (preferences, password change, JSON data export, and full account deletion).
- **Prompt Log (Key Logger — 25 Prompts):** See [PROMPT_LOG.md](./PROMPT_LOG.md).

SelfTalkShift is a full-stack, CBT-inspired (Cognitive Behavioural Therapy) cognitive reframing platform. It helps users capture negative automatic thoughts, explore emotions and common thinking traps, examine evidence through guided CBT questions, craft realistic balanced alternative thoughts, and track their personal thought patterns over time.

> **Important disclaimer:** SelfTalkShift is an educational self-reflection tool—not a medical service, diagnostic tool, or substitute for professional therapy.

---

## Technical Flow (Reference for Hand-Drawn Diagram)

```text
[End User / Browser]
        │
        ▼
[React + Vite Frontend (client/)]
  • Landing / Auth / Dashboard / 7-Step Reframing Wizard
  • Thought Journal / Thinking Traps Library / Analytics / Profile
        │  Axios (HTTP-only JWT cookie, JSON)
        ▼
[Node.js + Express REST API (server/)]
  • Security Middleware: Helmet, CORS, Rate Limiter, NoSQL Sanitizer
  • Auth Middleware (JWT verify) + express-validator
        │
        ├──► [cbtService.js]
        │       1. Deterministic Safety Check (safetyCheck.js)
        │       2. Optional AI Provider (Gemini / OpenAI / Anthropic)
        │       3. Automatic Rule-Based CBT Fallback (distortionsData.js)
        │
        ▼
[MongoDB + Mongoose]
  • Users Collection (hashed password, preferences)
  • ThoughtRecords Collection (userId-scoped, indexed)
```

---

## Core Features

- **Public Wellness Landing Page** — Clear introduction, How It Works, Features, About, and legal/disclaimer pages.
- **Secure Authentication** — Registration, login, logout, forgot/reset password, bcrypt password hashing, HTTP-only JWT cookies, protected routes.
- **7-Step Cognitive Reframing Engine** — Interactive workflow:
  1. Identify the Thought (with deterministic safety screening)
  2. Identify Emotions (10 categories + 1–10 intensity rating)
  3. Identify Thinking Traps (all 12 cognitive distortions + option to disagree / choose "None of these")
  4. Guided CBT Questioning (adaptive, contextual reflection prompts)
  5. Balanced Alternative Thought (optional drafts from the user's own answers — never forced positivity)
  6. Emotional Check-In (before vs. after intensity rating)
  7. Review & Save (persisted privately to MongoDB)
- **Modular AI + Rule-Based Fallback** — `server/services/cbtService.js` supports OpenAI, Gemini, or Anthropic via backend environment variables and falls back seamlessly to its built-in rule-based CBT engine when AI is not configured or unavailable.
- **Personal Thought Journal** — Search, date/trap/emotion filtering, pagination, detailed view, editing, and deletion with confirmation.
- **Thinking Traps Library** — Educational reference covering all 12 cognitive distortions with search and category filters.
- **Progress Analytics** — Recharts visualisations computed exclusively from actual saved MongoDB records (zero hardcoded analytics).
- **Profile, Privacy & Safety** — Edit name, change password, privacy & AI preferences, JSON thought record export, full account deletion, and deterministic crisis-support screening.

---

## Project Structure

```text
d:\CBT/
├── client/                  # React + Vite + Tailwind CSS + Recharts
│   └── src/
│       ├── components/      # Reusable calming wellness UI system
│       ├── context/         # AuthContext & ToastContext
│       ├── layouts/         # PublicLayout & AppLayout
│       ├── pages/           # Lazy-loaded feature pages
│       ├── services/        # Axios API service layer
│       ├── utils/           # Constants & formatters
│       ├── App.jsx
│       └── main.jsx
├── server/                  # Node.js + Express + MongoDB (Mongoose)
│   ├── config/              # Env & database connection
│   ├── controllers/         # REST API controllers
│   ├── middleware/          # Auth, validation, rate limiting, logging, error handling
│   ├── models/              # User & ThoughtRecord Mongoose schemas
│   ├── routes/              # Modular Express routes
│   ├── services/            # cbtService.js (AI adapter + rule-based fallback)
│   ├── tests/               # Node built-in unit tests
│   ├── utils/               # Distortions data, safety screening, sanitizers, tokens
│   ├── validators/          # express-validator request validation chains
│   ├── app.js
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** `>= 18.0.0` (includes `npm` and `node --test`)
- **MongoDB** `>= 6.0` (local MongoDB service or MongoDB Atlas URI)

---

## Quick Start

1. **Install dependencies** (root, server, and client):
   ```bash
   npm run install:all
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `server/.env` and update values:
   ```bash
   cp .env.example server/.env
   ```
   Key variables:
   - `MONGODB_URI` — e.g. `mongodb://127.0.0.1:27017/selftalkshift`
   - `JWT_SECRET` — long random string (required in production)
   - `CLIENT_URL` — `http://localhost:5173` (development) or your deployed frontend URL
   - `AI_PROVIDER` — `none` (default rule-based), `openai`, `gemini`, or `anthropic`
   - `AI_API_KEY` — optional backend-only provider key (never exposed to frontend)

3. **Run in development mode** (starts backend on `:5000` and frontend on `:5173`):
   ```bash
   npm run dev
   ```

4. **Run backend unit tests:**
   ```bash
   npm test
   ```

---

## API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`

### Thought Records (`/api/thoughts` — Protected)
- `POST /api/thoughts`
- `GET /api/thoughts?page=1&limit=10&search=&distortion=&emotion=&startDate=&endDate=`
- `GET /api/thoughts/export`
- `GET /api/thoughts/:id`
- `PUT /api/thoughts/:id`
- `DELETE /api/thoughts/:id`

### CBT Engine (`/api/cbt`)
- `GET /api/cbt/distortions` (public educational library)
- `POST /api/cbt/analyse-thought` (protected)
- `POST /api/cbt/generate-questions` (protected)
- `POST /api/cbt/generate-balanced-thought` (protected)

### Analytics (`/api/analytics` — Protected)
- `GET /api/analytics/dashboard`
- `GET /api/analytics/thinking-traps`
- `GET /api/analytics/emotions`
- `GET /api/analytics/activity?range=weekly|monthly`

### Profile (`/api/users` — Protected)
- `GET /api/users/profile`
- `PUT /api/users/profile`
- `PUT /api/users/change-password`
- `DELETE /api/users/account`

---

## Deployment Checklist

1. Set `NODE_ENV=production`, `COOKIE_SECURE=true`, and `COOKIE_SAME_SITE=none` (if frontend and backend are on different domains over HTTPS).
2. Generate a cryptographically strong `JWT_SECRET`.
3. Configure `CLIENT_URL` to your exact HTTPS frontend origin.
4. Build the frontend with `npm run build` (`client/dist`) and deploy to a static host (e.g., Vercel, Netlify, Cloudflare Pages).
5. Deploy `server/` with `npm start` on Node hosting (e.g., Render, Railway, Fly.io, VPS) backed by MongoDB Atlas.
6. Ensure `server/.env` and API keys are never committed to version control.
