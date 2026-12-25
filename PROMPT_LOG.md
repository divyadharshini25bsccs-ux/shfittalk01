# SelfTalkShift — Prompt Log (Key Logger)

> **Student Details** *(fill in before submission)*
> - **Chest Number:** `[INSERT CHEST NUMBER]`
> - **Project Name:** SelfTalkShift
> - **Domain:** Mental Wellness / Cognitive Behavioural Therapy (CBT)
> - **Total Prompts Mapped:** 25

This document maps the 25 structured prompts used to design, build, test, and document **SelfTalkShift** phase by phase.

| # | Phase / Module | Prompt Summary | Target Files / Output | Verification / Outcome |
| :-: | :--- | :--- | :--- | :--- |
| 1 | Phase 1: Architecture | Design the full-stack MERN folder structure for SelfTalkShift with clear separation of client and server. | `client/`, `server/`, `package.json`, `.env.example`, `.gitignore` | Project skeleton created cleanly |
| 2 | Phase 1: Backend Setup | Configure Node.js, Express, environment loader, and MongoDB connection using Mongoose. | `server/package.json`, `server/config/env.js`, `server/config/db.js` | Modular server config ready |
| 3 | Phase 1: Utilities | Create reusable backend helpers for API errors, async handling, input sanitization, and JWT HTTP-only cookies. | `server/utils/apiError.js`, `asyncHandler.js`, `sanitize.js`, `token.js` | Shared helpers prevent duplication |
| 4 | Phase 1: CBT Knowledge Base | Define the single source of truth for all 12 cognitive distortions and emotion options. | `server/utils/distortionsData.js` | 12 traps with definitions, examples, and challenge questions |
| 5 | Phase 1: Safety Screening | Build a deterministic rule-based safety checker for crisis and elevated distress language. | `server/utils/safetyCheck.js` | Flags immediate risk without relying only on AI |
| 6 | Phase 1: Database Schemas | Create Mongoose models for `User` and `ThoughtRecord` with bcrypt hashing and performance indexes. | `server/models/User.js`, `server/models/ThoughtRecord.js` | Unique email & compound `userId + createdAt` indexes |
| 7 | Phase 2: UI Design System | Set up React, Vite, Tailwind CSS with a calming lavender, sage green, warm off-white, and charcoal palette. | `client/package.json`, `vite.config.js`, `tailwind.config.js`, `src/index.css` | Cohesive SaaS wellness theme configured |
| 8 | Phase 2: Core UI Components | Build reusable components: Button, Card, Input, Textarea, Badge, Modal, ConfirmModal, Skeleton, EmptyState, Logo. | `client/src/components/*.jsx` | Consistent, accessible UI primitives |
| 9 | Phase 2: Layouts & Landing Page | Create responsive public layout and landing page with Hero, How It Works, Features, About, and legal pages. | `PublicLayout.jsx`, `LandingPage.jsx`, `LegalPage.jsx` | Complete public-facing site and footer |
| 10 | Phase 3: Auth Middleware & Validation | Implement JWT cookie protection, `express-validator` chains, rate limiting, privacy-safe logger, and error handler. | `server/middleware/*.js`, `server/validators/authValidator.js` | Protected routes and clean validation errors |
| 11 | Phase 3: Auth API & Controllers | Build register, login, logout, current user, forgot password, and reset password REST endpoints. | `server/controllers/authController.js`, `server/routes/authRoutes.js` | Secure password hashing and cookie sessions |
| 12 | Phase 3: Auth Frontend Flow | Create `AuthContext`, `ToastContext`, `ProtectedRoute`, and login/register/forgot/reset password pages. | `client/src/context/*.jsx`, `client/src/pages/Auth/*.jsx` | End-to-end session persistence in React |
| 13 | Phase 4: Analytics API | Write MongoDB aggregation pipelines for dashboard KPIs, weekly/monthly activity, traps, and emotion intensity. | `server/controllers/analyticsController.js`, `server/routes/analyticsRoutes.js` | Zero fake or hardcoded analytics |
| 14 | Phase 4: Personalised Dashboard | Build the authenticated dashboard with welcome header, real KPI cards, Recharts weekly bar chart, and empty onboarding state. | `client/src/pages/Dashboard/DashboardPage.jsx`, `AppLayout.jsx` | Live user insights with graceful empty state |
| 15 | Phase 5: Reframing Wizard UI | Create the 7-step interactive cognitive reframing workflow with `ProgressStepper`, `IntensitySlider`, and `SafetyNoticeModal`. | `client/src/pages/Reframing/ReframingWizardPage.jsx` | Core CBT experience from thought to balanced summary |
| 16 | Phase 5: Thought Record API | Implement full CRUD and JSON export endpoints for `ThoughtRecord` with strict `userId` ownership checks. | `server/controllers/thoughtController.js`, `server/routes/thoughtRoutes.js` | Users can only access their own records |
| 17 | Phase 6: AI & Fallback Service | Build provider-independent `cbtService.js` supporting Gemini/OpenAI/Anthropic with seamless rule-based fallback. | `server/services/cbtService.js`, `server/controllers/cbtController.js`, `cbtRoutes.js` | Works reliably with or without an AI API key |
| 18 | Phase 7: Thought Journal | Create searchable, filterable, paginated Thought Journal page showing Original → Trap → Balanced cards and delete confirmation. | `client/src/pages/ThoughtJournal/ThoughtJournalPage.jsx` | Full journal management connected to REST API |
| 19 | Phase 7: Thought Detail & Edit | Build the detailed record view showing paired CBT questions/answers with inline editing and deletion. | `client/src/pages/ThoughtJournal/ThoughtDetailPage.jsx` | Smooth review and update workflow |
| 20 | Phase 8: Thinking Traps Library | Implement the educational library of all 12 cognitive distortions with search and category filters (public + workspace). | `client/src/pages/ThinkingTraps/ThinkingTrapsPage.jsx`, `App.jsx` | Accessible at `/thinking-traps` and `/library` |
| 21 | Phase 9: Progress Analytics Page | Build the Analytics page with Recharts area, bar, and line charts from real MongoDB data and neutral framing. | `client/src/pages/Analytics/AnalyticsPage.jsx` | Accurate weekly/monthly reflection tracking |
| 22 | Phase 10: Profile & Privacy Settings | Implement profile editing, password change, AI/privacy preferences, JSON data export, and account deletion. | `server/controllers/userController.js`, `client/src/pages/Profile/ProfilePage.jsx` | Full user control over personal data |
| 23 | Phase 10: Security Hardening | Wire `helmet`, strict CORS, body size limits, NoSQL operator stripping, and lazy-loaded frontend routing. | `server/app.js`, `server/server.js`, `client/src/App.jsx` | Secure production-ready configuration |
| 24 | Phase 10: Automated Unit Tests | Write unit tests for `cbtService` rule-based engine, safety screening, regex escaping, and sanitization helpers. | `server/tests/cbtService.test.js`, `server/tests/safetyAndSanitize.test.js` | Core logic and safety checks verified |
| 25 | Phase 11: Verification & Documentation | Verify JSON configs, relative imports, API key setup, and complete `README.md` with Technical Flow and submission info. | `README.md`, `PROMPT_LOG.md` | Project documented and ready for submission |
