# HireLens

**Browser-native live interview intelligence — no desktop install, no meeting bots.**

HireLens captures audio directly from your **microphone** and a **shared browser meeting tab**, streams a speaker-labeled transcript in real time, tracks rubric coverage live, lets interviewers bookmark key moments, and produces structured evaluation reports, PDF/Markdown exports, and grounded Q&A threads over saved interviews.

---

## Product Demo Video (1080p)

[![Watch HireLens 1080p Launch Video](brag-output/brag.jpg)](brag-output/brag.mp4)

> Click the preview above or open **[brag-output/brag.mp4](brag-output/brag.mp4)** to watch the 20-second 1080p product walkthrough.

---

## Key Capabilities

### 1. Live Interview Room (`/app`)
- **Dual-source browser audio capture**: Records interviewer audio via `getUserMedia` (with echo cancellation) and candidate/call audio via `getDisplayMedia` (`Share tab audio` in Chrome or Edge).
- **Real-time streaming transcript**: Downsamples audio in-browser via an `AudioWorklet` (`16 kHz` mono 16-bit PCM) and streams over WebSockets to Gemini Live for low-latency interim and final transcription with `Interviewer` vs. `Candidate` labels and `mm:ss` timestamps.
- **Transcript search & auto-scroll**: Search live or completed transcripts by speaker or keyword, toggle auto-scroll, and click or drag-select text to pin excerpts.
- **Skill rubric & live AI coverage**: Use the starter rubric, build custom criteria, or generate a role-specific rubric with AI before starting. As the candidate speaks, HireLens links rubric criteria to supporting candidate utterances and suggests targeted follow-up questions.
- **Highlights & live bookmarks**: Pin **Strong Signals** and **Red Flags** (optionally tagged to a rubric skill), or click **Mark moment** during an active interview to bookmark the current timestamp and jump back later.
- **Autosave**: Logged-in sessions sync continuously to MongoDB during and after the interview.

### 2. Candidate Evaluation Reports
- **Structured AI scorecards**: Generates an executive summary, overall score (`0–100`), hiring recommendation (`Strong hire`, `Hire`, `Lean hire`, `No hire`, `Needs more signal`), per-criterion scores (`0–20`), question coverage breakdown, strengths, concerns, highlights, and suggested follow-up questions.
- **Human-in-the-loop framing**: AI conclusions are presented as decision support alongside verbatim transcript quotes and clickable timestamps that jump back to the exact line in the Interview Room.
- **Exports & print**: Download client-rendered A4 **PDF** reports (`@react-pdf/renderer`), **Transcript & Scorecard PDFs**, **Markdown** summaries, or print directly using the built-in print layout.

### 3. Ask AI (Grounded Interview Q&A)
- **Single-interview context**: Ask follow-up questions about any saved interview (grounded in the transcript, rubric, highlights, and optional evaluation report).
- **Streaming responses & citations**: Answers stream over NDJSON and link factual claims to timestamped candidate quotes that open directly in the Interview Room.
- **Persisted thread history**: Multiple conversation threads per interview are saved to MongoDB and can be reopened or deleted.

### 4. Workspace Shell, Past Interviews & Themes
- **Dashboard**: Real-time summary metrics from MongoDB (total interviews, interviews this week, reports generated, average duration), recent interviews table, and recent activity feed.
- **Past Interviews**: Searchable, sortable history table with filters by position, date window (`7d` / `30d`), and report status, plus a built-in demo session (`Jordan Lee`).
- **Light, Dark & System themes**: Instant theme switching across the landing page, auth screen, and workspace with persistence in `localStorage` and print-safe overrides.

---

## Tech Stack & Everything Used

| Layer | Technology / Module | Purpose |
| :--- | :--- | :--- |
| **Framework** | Next.js `15.5.6` (App Router) | Routing (`/`, `/app`), API route handlers, `next/font/google` (`Inter`) |
| **UI & Icons** | React `19.3.1`, Lucide React `1.87.0` | Component UI, 3-panel responsive workspace, consistent iconography |
| **Styling** | Custom CSS design system (`src/styles.css`, `src/landing/landing.css`) | CSS variables for Light/Dark themes, `@media print`, `prefers-reduced-motion` |
| **Audio Capture** | Web Audio API, `AudioWorklet` (`public/pcm-worklet.js`), `getUserMedia`, `getDisplayMedia` | Dual-channel mic + tab audio capture, stereo-to-mono downsampling to 16 kHz Int16 PCM (`3200`-byte / 100 ms frames) |
| **Speech Framing** | Custom RMS VAD (`server/speech.js`) | Filters silence (`minimumLevel = 310`), retains 300 ms lead-in audio, sends `activityStart` / `activityEnd` boundaries |
| **WebSocket Transport** | `ws` `8.23.1` (`scripts/dev-server.mjs`), `@vercel/functions` `3.4.3` (`app/api/transcribe/route.js`) | Local upgrade on `/hirelens-ws/transcribe`; Vercel Fluid Compute upgrade on `/api/transcribe` |
| **Live STT** | Gemini Live Bidi WebSocket (`gemini-3.5-transcribe-live`) | Real-time verbatim transcription with interim/final text and 9-minute session rotation |
| **AI Analysis & Reports** | Gemini REST & SSE (`gemini-3.5-flash-lite`) | Schema-validated rubric generation, live evidence/follow-up tracking, evaluation reports, streaming Q&A |
| **Database** | MongoDB + Mongoose `9.13.2` (`server/database.js`) | `Account`, `Interview`, and `ChatThread` collections with owner-scoped compound indexes |
| **Authentication** | Node `node:crypto` (`server/auth.js`) | `scrypt` per-user salted password hashing, `timingSafeEqual`, HMAC-SHA256 `HttpOnly` `SameSite=Lax` session cookie |
| **PDF Export** | `@react-pdf/renderer` `4.3.0` | Client-side PDF generation for evaluation reports and transcript scorecards |
| **Testing** | `node:test`, Playwright `1.65.2` | 22 unit/MongoDB integration tests + 8 end-to-end Chrome browser tests |

---

## Architecture Overview

```text
Browser (Chrome / Edge)
 ├── Mic (getUserMedia) ──┐
 │                        ├─▶ AudioWorklet (16kHz PCM) ─▶ WebSocket (/hirelens-ws/transcribe or /api/transcribe)
 └── Tab (getDisplayMedia)┘                                     │
                                                                ▼
                                                    server/speech.js (RMS VAD + 300ms lead-in)
                                                                │
                                                                ▼
                                                    Gemini Live Bidi WebSocket (gemini-3.5-transcribe-live)
                                                                │
                                            ┌───────────────────┴───────────────────┐
                                            ▼                                       ▼
                              Interim & Final Transcript               REST / SSE (gemini-3.5-flash-lite)
                              (Interviewer / Candidate)                ├── /api/rubric/generate
                                            │                          ├── /api/analyze (debounced live evidence)
                                            ▼                          ├── /api/report/generate
                                  MongoDB (Mongoose)                   └── /api/interviews/[id]/ask (NDJSON stream)
                          Accounts · Interviews · ChatThreads
```

---

## Project Structure

```text
app/
  layout.jsx                          # Root layout, Inter font, early theme boot script
  page.jsx                            # Public landing page (/)
  app/page.jsx                        # Authenticated workspace shell (/app)
  api/
    status/route.js                   # Server health & Gemini configuration check
    transcribe/route.js               # Vercel WebSocket upgrade endpoint (/api/transcribe)
    auth/{register,login,logout,me}/  # Cookie-based auth endpoints
    rubric/generate/route.js          # AI rubric generation
    analyze/route.js                  # Live transcript -> rubric evidence & follow-up
    report/generate/route.js          # Stateless report generation (e.g. demo session)
    interviews/route.js               # List saved interviews
    interviews/[id]/route.js          # Upsert / delete interview scorecard
    interviews/[id]/report/generate/  # Persisted report generation
    interviews/[id]/ask/route.js      # Streaming NDJSON Q&A over one interview
    interviews/[id]/chats/            # CRUD for saved Q&A threads
lib/
  auth.js, db.js, env.js              # Runtime auth, Mongoose connection caching, env helpers
  next-http.js, route-session.js      # Request/cookie/response adapters
  transcribe-route.js                 # Shared WebSocket auth + socket binding
server/
  auth.js                             # scrypt hashing & HMAC session cookies
  database.js                         # Mongoose schemas (Account, Interview, ChatThread)
  gemini.js                           # Gemini Live WebSocket + REST + SSE integrations
  speech.js                           # PCM RMS speech boundary detection
  transcribe-connection.js            # Upstream session lifecycle, reconnects, 9m rotation
  retrieval.js                        # Q&A prompt context & candidate citation mapping
  chat.js, interview-api.js           # Serialization & input validation
  handlers.js                         # Route business logic
public/
  pcm-worklet.js                      # AudioWorkletProcessor (hirelens-pcm)
scripts/
  dev-server.mjs                      # Local Next.js HTTP + WebSocket server
src/
  App.jsx, audio.js, interview.js     # Workspace state, audio pipeline, rubric/session models
  styles.css                          # Design system tokens (Light & Dark), app & print styles
  landing/                            # Landing page styles & workspace preview
  views/                              # LandingPage, DashboardView, InterviewRoomView,
                                      # ReportPage, AskAiView, PastInterviewsView, SettingsView
  components/                         # Sidebar, AuthScreen, ThemeToggle, Modal, CandidateReport,
                                      # ScoreRing, ScoreBar, PDF export buttons, ui/* primitives
  lib/                                # theme, report coercion/markdown, ask-stream, chat, pdf
test/
  *.test.js                           # Unit & MongoDB integration tests (node --test)
  *.spec.js                           # Playwright E2E browser specs
```

---

## Local Setup

### Prerequisites
- **Node.js `22.12+`**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/hirelens`) or a remote MongoDB URI
- **Desktop Chrome or Edge** (required for `getDisplayMedia` tab audio sharing)
- **Gemini API key** (`GEMINI_API_KEY`) for live transcription and AI features

### Installation & Run

```bash
npm ci
cp .env.example .env
```

Edit `.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/hirelens
SESSION_SECRET=replace-with-a-long-random-secret
COOKIE_SECURE=false
```

Start the development server:

```bash
npm run dev
```

- **Landing page**: [http://localhost:3000/](http://localhost:3000/)
- **Workspace**: [http://localhost:3000/app](http://localhost:3000/app)

> **Important:** Always use `npm run dev` locally rather than plain `next dev`. `npm run dev` starts [`scripts/dev-server.mjs`](scripts/dev-server.mjs), which attaches the local WebSocket upgrade handler at `/hirelens-ws/transcribe`. Production deployments on Vercel use `/api/transcribe` with Fluid Compute enabled ([`vercel.json`](vercel.json)).

### Production Build

```bash
npm run build
npm start
```

---

## Environment Variables

| Variable | Required | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | For STT & AI | `""` | Enables live transcription, rubric generation, live evidence, reports, and Ask AI |
| `MONGODB_URI` | Yes | `mongodb://127.0.0.1:27017/hirelens` | MongoDB connection string |
| `SESSION_SECRET` | Production | `'hirelens-local-dev-secret'` (dev only) | HMAC secret for signing session cookies (throws in production if unset) |
| `COOKIE_SECURE` | Production | `'false'` (`true` on Vercel) | Adds `Secure` attribute to `hirelens_session` cookies |
| `PORT` | No | `3000` | HTTP/WebSocket server port |
| `NEXT_PUBLIC_TRANSCRIBE_PATH` | No | `/hirelens-ws/transcribe` (dev) / `/api/transcribe` (prod) | Overrides the client WebSocket path |
| `HIRELENS_DEV_TRANSCRIBE_PATH` | No | `/hirelens-ws/transcribe` | Overrides the dev server WebSocket path |

---

## Testing

```bash
npm test              # 22 unit + MongoDB auth/isolation integration tests (node --test)
npm run test:api      # MongoDB auth & isolation integration test only (requires local MongoDB)
npm run test:browser  # 8 Playwright E2E tests in Chrome (starts isolated test server on port 4181)
npm run build         # Verifies Next.js production compilation & static/dynamic route generation
```

---

## Deploying to Vercel

1. Set `MONGODB_URI`, `GEMINI_API_KEY`, and a strong `SESSION_SECRET` in Vercel environment variables.
2. Enable **Fluid Compute** in your Vercel project settings so [`app/api/transcribe/route.js`](app/api/transcribe/route.js) can upgrade WebSocket connections (`maxDuration: 300` configured in [`vercel.json`](vercel.json)).
3. Deploy via `vercel --prod` or Git integration.
