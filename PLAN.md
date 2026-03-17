# AI Scenario App — Implementation Plan

## Project Summary

Voice-first role-play learning platform. Authors compose **Coach + Character + Scenario = Role Play**. Learners speak with AI characters via OpenAI Realtime API. Post-session evaluation provides structured feedback.

---

## Infrastructure Setup

### Supabase
- **New project**: `scenario-lib` in org `elyiotlclonlnpqagoxt`, region `us-east-1`
- **Cost**: $10/month
- Used for: Postgres database, auth, storage (visual assets), Row Level Security

### Render
- **Workspace**: My Workspace (`tea-cspt6gggph6c739lf9e0`)
- **Backend**: Node.js web service (`scenario-lib-api`) — starter plan, Oregon
- **Frontend**: Vue 3 static site (`scenario-lib-client`) — free plan, Oregon
- Both auto-deploy from a GitHub repo (to be created or specified)

### Environment Variables (Render backend)
- `OPENAI_API_KEY` — from .env
- `GEMINI_API_KEY` — from .env (used for cheap authoring assistant tasks)
- `SUPABASE_URL` — from new project
- `SUPABASE_SERVICE_ROLE_KEY` — from new project
- `SUPABASE_ANON_KEY` — from new project

---

## Phase 1: Database Schema (Supabase Migrations)

### Migration 1: Core Tables

#### `coaches`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | default gen_random_uuid() |
| title | text NOT NULL | |
| description | text | |
| coaching_style | text NOT NULL | |
| tone | text NOT NULL | |
| strictness | text NOT NULL | check: low/medium/high |
| focus_areas | text[] | |
| feedback_timing | text NOT NULL | check: post_session/light_live/hybrid |
| default_evaluation_mode | text NOT NULL | check: none/feedback_only/score_feedback/pass_fail_feedback |
| prompt_template | text NOT NULL | |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | default now() |

#### `characters`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| name | text NOT NULL | |
| role | text NOT NULL | |
| personality | text NOT NULL | |
| goals | text[] | |
| frustrations | text[] | |
| objections | text[] | |
| communication_style | text NOT NULL | |
| emotional_baseline | text NOT NULL | |
| escalation_style | text NOT NULL | |
| backstory | text | |
| voice_style_hints | text[] | |
| prompt_template | text NOT NULL | |
| visual_profile | jsonb | CharacterVisualProfile |
| portrait_asset_id | uuid FK | -> visual_assets |
| created_at / updated_at | timestamptz | |

#### `scenarios`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| title | text NOT NULL | |
| category | text NOT NULL | |
| learner_role | text NOT NULL | |
| situation | text NOT NULL | |
| objective | text NOT NULL | |
| business_context | text | |
| constraints | text[] | |
| important_facts | text[] | |
| possible_tensions | text[] | |
| difficulty | text NOT NULL | check: easy/medium/hard |
| expected_conversation_length_minutes | int | |
| prompt_template | text NOT NULL | |
| visual_profile | jsonb | ScenarioVisualProfile |
| cover_asset_id | uuid FK | -> visual_assets |
| created_at / updated_at | timestamptz | |

#### `evaluation_guidances`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| mode | text NOT NULL | check: none/feedback_only/score_feedback/pass_fail_feedback |
| freeform_prompt | text NOT NULL | |
| generated_criteria | text[] | |
| source_material_ids | uuid[] | |
| scoring_scale | jsonb | {type, min, max} |
| output_schema_version | text NOT NULL | default '1.0' |
| created_at / updated_at | timestamptz | |

#### `role_plays`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| title | text NOT NULL | |
| coach_id | uuid FK NOT NULL | -> coaches |
| character_id | uuid FK NOT NULL | -> characters |
| scenario_id | uuid FK NOT NULL | -> scenarios |
| evaluation_guidance_id | uuid FK | -> evaluation_guidances |
| language | text | default 'en' |
| industry | text | |
| tags | text[] | |
| status | text NOT NULL | check: draft/published/archived |
| published_version | int | |
| visual_mode | text | default 'none' |
| cover_asset_id | uuid FK | -> visual_assets |
| created_at / updated_at | timestamptz | |

#### `visual_assets`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| type | text NOT NULL | check: character_portrait/scenario_cover/role_play_cover |
| source | text NOT NULL | check: generated/uploaded |
| status | text NOT NULL | check: pending/ready/failed |
| storage_url | text | |
| thumbnail_url | text | |
| alt_text | text | |
| width | int | |
| height | int | |
| style_preset | text | |
| prompt_text | text | |
| prompt_version | int | |
| metadata | jsonb | |
| created_at / updated_at | timestamptz | |

### Migration 2: Session & Results Tables

#### `sessions`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| role_play_id | uuid FK NOT NULL | -> role_plays |
| learner_id | text NOT NULL | external learner identifier |
| status | text NOT NULL | check: active/completed/abandoned |
| started_at | timestamptz | default now() |
| ended_at | timestamptz | |
| duration_seconds | int | |
| transcript | jsonb | array of {speaker, text, timestamp} |
| raw_events | jsonb | raw realtime events for debugging |
| created_at | timestamptz | |

#### `evaluation_results`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| session_id | uuid FK NOT NULL UNIQUE | -> sessions |
| overall_score | numeric | |
| pass | boolean | |
| summary | text | |
| strengths | text[] | |
| missed_opportunities | text[] | |
| criteria_results | jsonb | array of {criterion, score, passed, feedback, evidence} |
| raw_evaluator_json | jsonb | |
| completion_status | text | completed/incomplete |
| success_status | text | passed/failed/unknown |
| normalized_score | jsonb | {raw, min, max, scaled} |
| scorm_payload | jsonb | |
| xapi_payload | jsonb | |
| created_at | timestamptz | |

#### `source_materials`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| title | text NOT NULL | |
| content | text NOT NULL | extracted text |
| file_url | text | Supabase storage path |
| file_type | text | pdf/docx/txt/etc |
| metadata | jsonb | |
| created_at / updated_at | timestamptz | |

### Migration 3: RLS Policies
- Enable RLS on all tables
- For V1: use Supabase anon key with permissive policies (single-tenant)
- Add `user_id` column to relevant tables when auth is needed

### Migration 4: Indexes & Functions
- Index on `role_plays(status)` for published lookups
- Index on `sessions(role_play_id, learner_id)` for learner history
- `updated_at` trigger function for auto-updating timestamps

---

## Phase 2: Backend Service (Node.js on Render)

### Project Structure
```
server/
  package.json
  index.js                    # Express app entry
  .env                        # local dev only
  routes/
    coaches.js                # CRUD for coaches
    characters.js             # CRUD for characters
    scenarios.js              # CRUD for scenarios
    evaluationGuidances.js    # CRUD for evaluation guidances
    rolePlays.js              # CRUD + publish for role plays
    sessions.js               # session create/complete/list
    realtime.js               # mint ephemeral client secrets
    generate.js               # AI generation endpoints
    promptQa.js               # evaluation prompt QA
    sourceMaterials.js        # upload & manage source docs
  services/
    promptComposer.js         # compose runtime instructions from coach+character+scenario
    evaluator.js              # post-session evaluation via OpenAI
    promptQaService.js        # lightweight prompt quality check
    generatorService.js       # AI generation of coach/character/scenario from docs
    scormService.js           # SCORM payload shaping
    xapiService.js            # xAPI statement emission
  lib/
    supabase.js               # Supabase client init
    openai.js                 # OpenAI client init
```

### Key Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET/POST/PUT/DELETE | `/api/coaches` | Coach CRUD |
| GET/POST/PUT/DELETE | `/api/characters` | Character CRUD |
| GET/POST/PUT/DELETE | `/api/scenarios` | Scenario CRUD |
| GET/POST/PUT/DELETE | `/api/evaluation-guidances` | Evaluation CRUD |
| GET/POST/PUT | `/api/role-plays` | Role play CRUD + publish |
| POST | `/api/role-plays/:id/publish` | Publish a role play |
| POST | `/api/realtime/client-secret` | Mint ephemeral OpenAI key |
| POST | `/api/sessions` | Create a new session |
| POST | `/api/sessions/:id/complete` | End session, trigger eval |
| GET | `/api/sessions/:id` | Get session + results |
| GET | `/api/sessions?rolePlayId=&learnerId=` | List sessions |
| POST | `/api/generate/from-docs` | AI generate all blocks from docs/prompt |
| POST | `/api/generate/coach` | AI generate single coach |
| POST | `/api/generate/character` | AI generate single character |
| POST | `/api/generate/scenario` | AI generate single scenario |
| POST | `/api/prompt-qa/review` | Review evaluation prompt quality |
| POST | `/api/source-materials` | Upload source material |

### Realtime Client Secret Flow
1. Frontend calls `POST /api/realtime/client-secret` with `rolePlayId`
2. Backend loads coach + character + scenario
3. Backend composes runtime instruction prompt via `promptComposer.js`
4. Backend calls OpenAI `/v1/realtime/client_secrets` with composed instructions
5. Returns ephemeral key to frontend (short-lived, browser-safe)

### Evaluation Pipeline
1. Frontend calls `POST /api/sessions/:id/complete` with transcript
2. Backend loads scenario, evaluation guidance, source materials
3. Backend calls OpenAI (`gpt-4o` or `gpt-5-mini`) with evaluator prompt
4. Parses structured JSON response
5. Normalizes into `NormalizedEvaluationResult`
6. Stores in `evaluation_results`
7. Optionally shapes SCORM/xAPI payloads

---

## Phase 3: Frontend (Vue 3 Static Site on Render)

### Project Structure
```
client/
  package.json
  vite.config.js
  index.html
  src/
    main.js
    App.vue
    router/
      index.js
    stores/                   # Pinia stores
      authoring.js
      session.js
    views/
      author/
        RolePlayLibrary.vue
        CreateRolePlay.vue
        StartFromDocs.vue
        AIGenerationReview.vue
        EditCoach.vue
        EditCharacter.vue
        EditScenario.vue
        EditEvaluation.vue
        PreviewRolePlay.vue
      learner/
        RolePlayLaunch.vue
        VoiceSession.vue      # Core realtime voice component
        SessionComplete.vue
        FeedbackView.vue
      admin/
        SessionReport.vue
        TranscriptViewer.vue
        AnalyticsDashboard.vue
    components/
      CoachCard.vue
      CharacterCard.vue
      ScenarioCard.vue
      TranscriptPanel.vue
      PromptQaIndicator.vue
      AudioVisualizer.vue
      EvaluationResultCard.vue
    composables/
      useRealtimeSession.js   # WebRTC + OpenAI Agents SDK wrapper
      useApi.js               # fetch wrapper pointing to backend
    lib/
      promptComposer.js       # client-side preview of composed prompt
```

### Key Views

**Author Flow:**
1. `RolePlayLibrary` — browse/search existing role plays, coaches, characters, scenarios
2. `CreateRolePlay` — choose manual assembly or AI-from-docs
3. `StartFromDocs` — upload docs / paste text / type prompt, call generate API
4. `AIGenerationReview` — review & edit generated coach/character/scenario/evaluation
5. `EditCoach/Character/Scenario/Evaluation` — individual editors
6. `PreviewRolePlay` — test the composed role play before publishing

**Learner Flow:**
1. `RolePlayLaunch` — intro card (objective, character info, context)
2. `VoiceSession` — WebRTC voice session with live transcript display
3. `SessionComplete` — transition screen while evaluation runs
4. `FeedbackView` — score, pass/fail, strengths, missed opportunities, criteria breakdown

**Admin Flow:**
1. `SessionReport` — list of sessions with scores/status
2. `TranscriptViewer` — full transcript with evaluation annotations
3. `AnalyticsDashboard` — trends, pass rates, common issues

### Voice Session Architecture
- Uses `@openai/agents` SDK `RealtimeAgent` + `RealtimeSession`
- `useRealtimeSession` composable manages:
  - Requesting ephemeral key from backend
  - Creating RealtimeAgent with composed instructions
  - Connecting microphone and audio output
  - Capturing transcript events
  - Sending transcript to backend on session end

---

## Phase 4: AI Generation Service

### Document-to-Scenario Pipeline
1. Author uploads docs or types prompt
2. Backend extracts text (for PDFs/DOCX via simple parsing)
3. Backend calls OpenAI with extraction prompt:
   - Infer learner objective, risks, tensions, character archetype, coach style
4. Backend generates structured outputs:
   - Coach, Character, Scenario, Evaluation Guidance
5. Backend checks library for similar items (basic text similarity)
6. Returns generated items + any matches for reuse

### Prompt QA Service
- Uses a lightweight model (Gemini Flash or GPT-4o-mini)
- Analyzes author's freeform evaluation prompt
- Returns: qualityScore, isUsable, issues[], suggestedRewrite, suggestedCriteria[]
- Frontend shows green/yellow/red indicator

---

## Phase 5: Integration Layer (Post-V1 polish)

### SCORM Output
- Map evaluation results to SCORM 1.2 / 2004 data model
- `cmi.core.lesson_status`, `cmi.core.score.raw`, `cmi.suspend_data`

### xAPI Output
- Shape xAPI statements with verb, result, extensions
- Include criteria breakdown in extensions

### REST API
- Webhook-style result delivery for external systems

---

## Implementation Order

| Step | What | Infra |
|------|------|-------|
| 1 | Create Supabase project | Supabase MCP |
| 2 | Run database migrations (tables, RLS, indexes) | Supabase MCP |
| 3 | Initialize Node.js backend project locally | Local |
| 4 | Build CRUD routes for all entities | Local |
| 5 | Build realtime client-secret endpoint | Local |
| 6 | Build prompt composer service | Local |
| 7 | Build evaluation service | Local |
| 8 | Build AI generation endpoints | Local |
| 9 | Build prompt QA endpoint | Local |
| 10 | Create GitHub repo, push backend | GitHub |
| 11 | Deploy backend to Render (web service) | Render MCP |
| 12 | Set environment variables on Render | Render MCP |
| 13 | Initialize Vue 3 frontend project locally | Local |
| 14 | Build author views (library, create, edit) | Local |
| 15 | Build learner views (launch, voice session, feedback) | Local |
| 16 | Build admin views (reports, transcript viewer) | Local |
| 17 | Push frontend, deploy to Render (static site) | Render MCP |
| 18 | End-to-end testing | Manual |

---

## Risk Notes

- **OpenAI Realtime API costs**: Voice sessions are expensive. Add session duration limits.
- **Ephemeral key security**: Keys expire quickly but backend must validate requests.
- **Evaluation consistency**: AI evaluators can vary. Store raw JSON for debugging.
- **Image generation**: Optional for V1. Start without images, add later.
- **Auth**: V1 is single-tenant. Add Supabase Auth when multi-tenant is needed.
