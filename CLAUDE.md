# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

AI Scenario App ("Scenario Lab") — a voice-first role-play learning platform. Authors compose **Coach + Character + Scenario = Role Play**. Learners speak with AI characters via OpenAI Realtime API (WebRTC). Post-session evaluation provides structured feedback with optional SCORM/xAPI output.

## Architecture

Monorepo with two independent apps:

- **`server/`** — Express.js backend (Node 18+, ES modules). Connects to Supabase (Postgres) and OpenAI APIs.
- **`client/`** — Vue 3 + Vite SPA. Uses Pinia for state, Tailwind CSS for styling, Vue Router with hash history.

The client proxies `/api` requests to the server during dev (Vite proxy → `localhost:3001`). In production, set `VITE_API_URL` to point at the deployed backend.

## Development Commands

```bash
# Server (from server/)
npm install
npm run dev          # node --watch index.js on port 3001

# Client (from client/)
npm install
npm run dev          # Vite dev server (proxies /api → :3001)
npm run build        # builds to ../dist/
```

Both must run simultaneously for local development.

## Key Data Flow

### Voice Session
1. Client calls `POST /api/realtime/client-secret` with `rolePlayId`
2. Server loads coach + character + scenario from Supabase
3. `promptComposer.js` assembles runtime instructions (safety policy → runtime rules → character → scenario → coach)
4. Server calls OpenAI Realtime Sessions API, returns ephemeral client secret
5. Client (`useRealtimeSession.js`) establishes WebRTC peer connection directly to OpenAI
6. On session end, transcript is sent to `POST /api/sessions/:id/complete`
7. `evaluator.js` calls OpenAI (gpt-4o) with structured JSON output for scoring

### AI Generation
- `POST /api/generate/from-docs` — generates all four building blocks from source text/prompt via `generatorService.js`
- `POST /api/prompt-qa/review` — lightweight prompt quality check via `promptQaService.js` (uses gpt-4o-mini)

## Environment Variables

Server requires (see `server/.env.example`):
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`
- `OPENAI_API_KEY`
- `PORT` (default 3001)

## Database

Supabase Postgres. Core tables: `coaches`, `characters`, `scenarios`, `evaluation_guidances`, `role_plays`, `sessions`, `evaluation_results`, `source_materials`, `visual_assets`. Schema details in `PLAN.md`.

Server uses the service role key (bypasses RLS). All DB access is through `@supabase/supabase-js` client in `server/lib/supabase.js`.

## Code Conventions

- ES modules throughout (`"type": "module"` in both package.json files)
- Server routes follow REST CRUD pattern in `server/routes/` — each file exports an Express Router
- Vue views organized by user role: `views/author/`, `views/learner/`, `views/admin/`
- Pinia stores: `authoring.js` (CRUD for all entity types) and `session.js` (learner sessions)
- API calls from client use `api` singleton from `client/src/composables/useApi.js` (not the `useApi()` composable which wraps with loading state)
- OpenAI structured output uses `response_format: { type: 'json_object' }` with schema defined in the system prompt

## Deployment

- Backend: Render web service (Node.js)
- Frontend: Render static site (serves Vite build output)
- Database: Supabase (project `scenario-lib`, us-east-1)
