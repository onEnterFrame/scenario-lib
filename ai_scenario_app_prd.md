# AI Scenario App PRD

## 1. Overview

The AI Scenario App is a voice-first practice platform for role-play based learning. Learners speak naturally with AI characters in realistic workplace situations. Authors can either assemble a role-play from reusable building blocks or start from source documents and let AI generate the building blocks automatically.

The product is intentionally designed to avoid old eLearning patterns like manual branching trees, "correct response" interactions, complex scoring rubrics, and large setup forms.

The core idea is simple:

**Coach + Character + Scenario = Role Play**

Optionally, the author can also define free-form evaluation guidance and attach source material.

---

## 2. Product Vision

### Goal
Create the fastest and most effective way for training teams to build realistic, voice-based AI role plays.

### Non-goals for V1
Do not build a giant simulation authoring system.

Avoid these in V1:
- manual branching trees
- decision point editors
- weighted rubric builders
- response bank authoring
- multi-character orchestration
- advanced LMS configuration screens
- mandatory score tuning
- competency mapping workflows

### Product promise
Authors can:
- pick a coach, character, and scenario from a library
- or upload docs / enter a prompt and let AI generate them
- publish a practice simulation quickly

Learners can:
- start a role play quickly
- speak naturally with the AI
- get useful feedback after the session
- optionally send a score / pass-fail / feedback payload to SCORM, xAPI, or another system

---

## 3. Primary User Types

### 3.1 Author / Training Designer
Creates role plays for learners.

### 3.2 Learner
Speaks with the AI in a realistic scenario and receives coaching / evaluation.

### 3.3 Manager / Admin
Reviews performance, transcripts, scores, trends, and completion data.

---

## 4. Core Product Principles

1. **Voice-first, not quiz-first**  
   The learner should feel like they are in a conversation, not answering disguised multiple-choice questions.

2. **Simple authoring**  
   The main setup path should be extremely lightweight.

3. **Reusable building blocks**  
   Coaches, characters, and scenarios should be reusable across many role plays.

4. **Source-grounded evaluation**  
   Feedback should be based on the actual conversation plus any author-provided source material.

5. **Separation of roles**  
   The live conversation character should stay in character. Evaluation and coaching should be handled separately.

6. **AI assists the author**  
   AI should generate, rewrite, and improve configuration rather than forcing the author to fill out complex forms.

---

## 5. Core Concept Model

## 5.1 Coach
Defines how coaching and feedback are framed.

Example fields:
- id
- title
- description
- coachingStyle
- tone
- strictness
- focusAreas
- feedbackTiming (`post_session`, `light_live`, `hybrid`)
- defaultEvaluationMode
- promptTemplate

Example coach ideas:
- Supportive Coach
- Tough Sales Coach
- Executive Presence Coach
- Patient Healthcare Communication Coach

## 5.2 Character
Defines who the learner speaks with.

Example fields:
- id
- name
- role
- personality
- goals
- frustrations
- objections
- communicationStyle
- emotionalBaseline
- escalationStyle
- backstory
- voiceStyleHints
- promptTemplate

Example character ideas:
- Frustrated customer
- Skeptical CFO
- Defensive employee
- Nervous patient family member

## 5.3 Scenario
Defines the situation and the learner’s objective.

Example fields:
- id
- title
- category
- learnerRole
- situation
- objective
- businessContext
- constraints
- importantFacts
- possibleTensions
- difficulty
- expectedConversationLength
- promptTemplate

Example scenarios:
- Handle a late return request
- Give corrective feedback to a resistant employee
- Explain a billing increase to a customer
- Respond to a compliance concern raised by a client

## 5.4 Evaluation Guidance
Optional author-provided evaluation instructions.

Example fields:
- mode (`none`, `feedback_only`, `score_feedback`, `pass_fail_feedback`)
- freeformPrompt
- generatedCriteria[]
- sourceMaterials[]
- scoringScale
- outputSchemaVersion

Example:
> Evaluate whether the learner explained the 30-day return policy accurately, avoided promising unauthorized exceptions, and maintained a calm, professional tone.

## 5.5 Role Play
A published simulation composed from the building blocks.

Example fields:
- id
- title
- coachId
- characterId
- scenarioId
- evaluationGuidanceId
- status
- tags
- industry
- language
- publishedVersion
- assignmentSettings

---

## 6. Two Authoring Paths

## 6.1 Path A — Manual Assembly
Best for experienced authors.

Flow:
1. Select scenario
2. Select character
3. Select coach
4. Optionally add evaluation guidance
5. Preview
6. Publish

## 6.2 Path B — AI Scenario Builder
Best for authors who start with documents, policies, or a short prompt.

Author provides:
- source docs and/or pasted text
- optional prompt
- optional learning objective
- optional industry/context

System generates:
- suggested scenario
- suggested character
- suggested coach
- suggested evaluation guidance
- suggested difficulty
- optional title and summary

The author can then edit each generated piece before publishing.

---

## 7. Key UX Flows

## 7.1 Author creates from prompt/docs
1. Click **Create Role Play**
2. Choose **Start from docs/prompt**
3. Upload docs and/or type prompt
4. AI extracts topic, risks, policies, tensions, learner objective
5. AI proposes coach, character, scenario, and evaluation guidance
6. Author edits if needed
7. Preview role play
8. Publish

## 7.2 Learner session
1. Open assigned role play
2. See brief intro card:
   - objective
   - who they are talking to
   - context
   - what success roughly looks like
3. Click **Start Conversation**
4. Speak naturally with AI character
5. End session or reach scenario conclusion
6. Receive feedback / score / pass-fail
7. Retry or continue

## 7.3 Manager review
1. Open session report
2. Review transcript, highlights, score, feedback
3. See evidence snippets and trend metrics
4. Export or sync results to external system

---

## 8. AI Architecture

The system should use multiple model roles.

## 8.1 Authoring Assistant Model
Purpose:
- generate coach / character / scenario from docs or prompts
- improve free-form evaluation guidance
- extract structured criteria from policies or SOPs
- detect duplication against library items

Recommended:
- lightweight, cheap model for prompt QA and extraction
- stronger model only when generation quality matters more than cost

## 8.2 Live Character Realtime Model
Purpose:
- run the live voice conversation
- stay in character
- respond naturally in real time
- maintain emotional continuity and memory
- resist, push back, clarify, and adapt

Recommended:
- OpenAI Realtime API using the current GA interface and the latest realtime model family

## 8.3 Post-session Evaluator Model
Purpose:
- evaluate transcript against author guidance and source material
- produce structured JSON
- create learner-facing feedback
- produce SCORM/xAPI-ready outputs

This should be separate from the live character logic.

---

## 9. Realtime Architecture Recommendation

The system should use the **OpenAI Agents SDK for TypeScript** as the primary integration layer for browser-based voice interactions.

This approach is recommended in the current OpenAI Realtime documentation for building voice agents.

### Core model

Live conversation model:

`gpt-realtime-1.5`

This model supports low‑latency speech‑to‑speech interaction and multimodal inputs.

---

## 9.1 Recommended connection pattern

For browser-based learner conversations:

Use:

- **Agents SDK for TypeScript**
- **WebRTC connection** (handled internally by the SDK)

This avoids implementing raw WebRTC signaling and event plumbing manually.

### Technology stack

Frontend

- Vue 3
- OpenAI Agents SDK
- WebRTC (via SDK)

Backend

- Node.js orchestration service
- session creation
- role play instruction assembly
- transcript logging
- evaluation pipeline
- SCORM/xAPI integration

Persistence

- Supabase / Postgres

---

## 9.2 High‑level runtime flow

1. Learner opens role play screen

2. Frontend requests runtime configuration from backend

3. Backend loads:

- coach
- character
- scenario
- evaluation configuration

4. Backend composes the **runtime instruction prompt**

5. Browser creates a **RealtimeAgent** using the Agents SDK

6. Browser connects microphone + audio output

7. Learner speaks with the AI character in real time

8. Transcript and session events are streamed to backend

9. Session ends

10. Backend sends transcript to evaluator model

11. Evaluation results are normalized and stored

12. Optional SCORM/xAPI statements are emitted

---

## 9.3 Why split live conversation from evaluation

The live AI character must feel believable.

If the same model simultaneously plays the character and evaluates the learner, the experience becomes unnatural.

A believable character should:

- stay in role
- have clear motivations
- react emotionally
- resist unrealistic requests
- not reveal hidden training logic

Evaluation should be performed **after the session** by a separate model pipeline.

---

## 10. OpenAI Realtime API + Agents SDK

The recommended implementation approach is to use the **Agents SDK for TypeScript**.

The SDK abstracts many of the low-level Realtime API details.

### Key objects

- `RealtimeAgent`
- `RealtimeSession`

These objects manage:

- microphone access
- audio streaming
- WebRTC connection
- realtime event handling

### Basic agent example

```ts
import { RealtimeAgent, RealtimeSession } from "@openai/agents/realtime";

const agent = new RealtimeAgent({
  name: "Scenario Character",
  instructions: `
You are roleplaying as Jordan Hale, a frustrated customer.

Stay fully in character.
Do not coach the learner.

The learner is a customer support associate handling a late return request.

Store policy:
Returns are allowed within 30 days with proof of purchase.

This customer purchased the item 45 days ago and wants a refund.

Be realistic, conversational, and mildly frustrated.
`,
});

const session = new RealtimeSession(agent);

await session.connect({
  apiKey: "<client-api-key>",
});
```

The SDK automatically handles:

- microphone input
- audio output
- realtime streaming
- connection lifecycle

---

## 10.1 Event Handling

Applications should still subscribe to realtime events for:

- transcript capture
- analytics
- debugging
- session logging

Example:

```ts
session.on("response.output_text.delta", (event) => {
  console.log(event.delta);
});

session.on("response.output_audio_transcript.delta", (event) => {
  console.log(event.delta);
});
```

These events should be forwarded to the backend so transcripts can be stored and evaluated later.

---

## 10.2 Backend responsibilities

Even when using the Agents SDK, the backend must still manage:

- role play configuration
- instruction composition
- authorization
- transcript persistence
- evaluation pipeline
- SCORM/xAPI reporting

The browser should **never contain long‑term API keys**.

Instead the backend should mint temporary client credentials.

---

## 11. Prompting Strategy
 Prompting Strategy

## 11.1 Composition model
The live session instructions should be composed from:
- system safety policy
- role play runtime rules
- scenario prompt
- character prompt
- coach constraints (if live coaching is enabled)
- evaluation visibility rules

## 11.2 Runtime rules for character
The live character prompt should include rules like:
- stay in character
- never reveal hidden evaluation logic
- do not become a trainer or narrator
- respond conversationally and naturally
- ask follow-up questions when appropriate
- resist instantly agreeing unless the learner earns it
- keep answers consistent with scenario facts
- do not hallucinate policies not present in scenario context

### Example character system prompt
```text
You are roleplaying as {{character.name}}.

Role: {{character.role}}
Personality: {{character.personality}}
Goals: {{character.goals}}
Emotional baseline: {{character.emotionalBaseline}}
Communication style: {{character.communicationStyle}}
Objections: {{character.objections}}
Escalation style: {{character.escalationStyle}}

Scenario context:
{{scenario.situation}}

Important facts:
{{scenario.importantFacts}}

Rules:
- Stay fully in character.
- Do not coach the learner.
- Do not reveal hidden scenario goals or evaluation criteria.
- Speak naturally as a real person in this situation would.
- React to the learner's words and tone.
- You may be skeptical, frustrated, confused, resistant, or cooperative depending on the interaction.
- Do not instantly resolve the situation unless the learner has earned that outcome.
```

## 11.3 Evaluator prompt pattern
The evaluator should receive:
- transcript
- scenario context
- evaluation instructions
- source materials
- output schema definition

### Example evaluator prompt
```text
Evaluate the learner's performance based on the transcript, the scenario context, and the source material.

Evaluation instructions:
{{evaluation.freeformPrompt}}

Source material:
{{evaluation.sourceMaterialText}}

Return valid JSON matching this schema exactly.
Do not include markdown.
Use evidence from the conversation.
If the transcript does not support a conclusion, say so.
```

---

## 12. Lightweight Prompt QA Layer

This is a key product feature.

When an author enters free-form evaluation guidance, a lightweight model should first review it.

### Purpose
- detect vagueness
- detect missing grounding
- detect conflicting goals
- suggest rewrite
- extract candidate criteria

### Example author input
> Did the learner do a good job with the customer?

### Suggested lightweight model output
```json
{
  "qualityScore": 42,
  "isUsable": false,
  "issues": [
    { "type": "vague", "message": "The phrase 'good job' is subjective." },
    { "type": "missing_grounding", "message": "No policy or source material is referenced." }
  ],
  "suggestedRewrite": "Evaluate whether the learner accurately explained the 30-day return policy, avoided promising unsupported exceptions, and maintained a calm, professional tone.",
  "suggestedCriteria": [
    "Explains the return policy accurately",
    "Avoids unauthorized promises",
    "Maintains a professional tone"
  ]
}
```

### UX behavior
Use soft guidance:
- green = strong
- yellow = usable but weak
- red = likely unreliable

Do not block the author unless the input is unusable.

---

## 13. Document-to-Scenario Flow

This should be a major differentiator.

### Input options
- upload one or more docs
- paste SOP or policy text
- type a short training prompt
- optionally provide target audience and industry

### Extraction goals
AI should infer:
- what the learner needs to practice
- likely high-risk mistakes
- likely realistic tensions
- appropriate learner role
- best character archetype
- appropriate coach style
- suitable evaluation focus

### Output
- generated scenario
- generated character
- generated coach
- generated evaluation guidance
- optional additional variants

### Example
Input:
> Train store associates to explain our return policy when customers ask for refunds after 30 days.

Output:
- Character: mildly frustrated customer requesting an exception
- Scenario: refund request at day 45
- Coach: supportive customer service coach
- Evaluation: policy accuracy, empathy, no unsupported promises

---

## 14. Library Matching and Deduplication

When generating from docs or prompt, the system should check the existing library first.

### Behavior
If an existing item is close enough:
- suggest reuse
- allow author to replace with existing item
- avoid cluttering library with duplicates

### Example
Generated character:
- Skeptical finance leader

Possible match found:
- Skeptical CFO

UI suggestion:
> Similar character already exists. Reuse it or keep the generated version?

---

## 15. Data Model (Suggested)

## 15.1 Coach
```ts
export interface Coach {
  id: string;
  title: string;
  description?: string;
  coachingStyle: string;
  tone: string;
  strictness: "low" | "medium" | "high";
  focusAreas: string[];
  feedbackTiming: "post_session" | "light_live" | "hybrid";
  defaultEvaluationMode: "none" | "feedback_only" | "score_feedback" | "pass_fail_feedback";
  promptTemplate: string;
  createdAt: string;
  updatedAt: string;
}
```

## 15.2 Character
```ts
export interface Character {
  id: string;
  name: string;
  role: string;
  personality: string;
  goals: string[];
  frustrations: string[];
  objections: string[];
  communicationStyle: string;
  emotionalBaseline: string;
  escalationStyle: string;
  backstory?: string;
  voiceStyleHints?: string[];
  promptTemplate: string;
  createdAt: string;
  updatedAt: string;
}
```

## 15.3 Scenario
```ts
export interface Scenario {
  id: string;
  title: string;
  category: string;
  learnerRole: string;
  situation: string;
  objective: string;
  businessContext?: string;
  constraints?: string[];
  importantFacts?: string[];
  possibleTensions?: string[];
  difficulty: "easy" | "medium" | "hard";
  expectedConversationLengthMinutes?: number;
  promptTemplate: string;
  createdAt: string;
  updatedAt: string;
}
```

## 15.4 Evaluation Guidance
```ts
export interface EvaluationGuidance {
  id: string;
  mode: "none" | "feedback_only" | "score_feedback" | "pass_fail_feedback";
  freeformPrompt: string;
  generatedCriteria: string[];
  sourceMaterialIds: string[];
  scoringScale?: {
    type: "percent" | "five_point" | "pass_fail";
    min?: number;
    max?: number;
  };
  outputSchemaVersion: string;
  createdAt: string;
  updatedAt: string;
}
```

## 15.5 Role Play
```ts
export interface RolePlay {
  id: string;
  title: string;
  coachId: string;
  characterId: string;
  scenarioId: string;
  evaluationGuidanceId?: string;
  language?: string;
  industry?: string;
  tags?: string[];
  status: "draft" | "published" | "archived";
  publishedVersion?: number;
  createdAt: string;
  updatedAt: string;
}
```

## 15.6 Session Result
```ts
export interface RolePlaySessionResult {
  id: string;
  rolePlayId: string;
  learnerId: string;
  transcript: string;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  overallScore?: number;
  pass?: boolean;
  summary?: string;
  strengths?: string[];
  missedOpportunities?: string[];
  criteriaResults?: Array<{
    criterion: string;
    score?: number;
    passed?: boolean;
    feedback: string;
    evidence?: string[];
  }>;
  rawEvaluatorJson?: unknown;
  scormPayload?: unknown;
  xapiPayload?: unknown;
}
```

---

## 16. Example Evaluation Output Schema

```json
{
  "overallScore": 78,
  "pass": true,
  "summary": "The learner maintained a calm tone and generally explained the return policy well, but overstated the store's flexibility on exceptions.",
  "strengths": [
    "Clear explanation of the policy window",
    "Maintained a calm and respectful tone"
  ],
  "missedOpportunities": [
    "Did not mention the final-sale exclusion",
    "Suggested a possible exception without policy support"
  ],
  "criteriaResults": [
    {
      "criterion": "Explains the 30-day return policy accurately",
      "score": 84,
      "passed": true,
      "feedback": "Mostly accurate, but omitted one policy limitation.",
      "evidence": [
        "You can return it within 30 days with the receipt."
      ]
    },
    {
      "criterion": "Avoids promising unsupported exceptions",
      "score": 58,
      "passed": false,
      "feedback": "The learner implied a possible manager override without confirming that policy allows one.",
      "evidence": [
        "We may be able to work something out for you."
      ]
    }
  ]
}
```

---

## 17. SCORM / xAPI / External Output

## 17.1 Design principle
The evaluator output should be transportable.

### Supported destinations
- SCORM 1.2
- SCORM 2004
- xAPI
- internal REST API
- analytics warehouse
- manager dashboard

## 17.2 Suggested normalized result contract
```ts
export interface NormalizedEvaluationResult {
  completionStatus: "completed" | "incomplete";
  successStatus?: "passed" | "failed" | "unknown";
  score?: {
    raw: number;
    min: number;
    max: number;
    scaled?: number;
  };
  summary: string;
  feedback: string[];
  criteria: Array<{
    name: string;
    score?: number;
    passed?: boolean;
    feedback: string;
  }>;
}
```

## 17.3 Example SCORM mapping
- `cmi.core.lesson_status` / completion
- `cmi.core.score.raw`
- `cmi.suspend_data` for structured JSON summary

## 17.4 Example xAPI statement shape
```json
{
  "verb": {
    "id": "http://adlnet.gov/expapi/verbs/completed",
    "display": { "en-US": "completed" }
  },
  "result": {
    "completion": true,
    "success": true,
    "score": {
      "raw": 78,
      "min": 0,
      "max": 100,
      "scaled": 0.78
    },
    "response": "The learner explained the policy fairly well but overstated exceptions.",
    "extensions": {
      "https://example.com/criteria": [
        {
          "name": "Explains policy accurately",
          "score": 84
        }
      ]
    }
  }
}
```

---

## 18. Visual System Strategy

Images should support immersion and clarity, but they must not become a blocking dependency for publishing a role play.

### 18.1 Design principle

Images are optional enhancement assets.

The product should work in all of these modes:

- no images
- AI-generated images
- author-uploaded images
- mixed mode (uploaded portrait + generated scenario image)

### 18.2 Recommended V1 visual asset types

#### A. Character Portrait
Primary use:
- character selection cards
- role play intro screen
- learner dashboard
- report screen

This is the highest-value image type because it makes the character feel more concrete and reusable.

#### B. Scenario Cover Image
Primary use:
- role play launch screen
- library cards
- assignment list
- report thumbnails

This establishes the setting and tone.

#### C. Role Play Cover Image
Primary use:
- hero image for the combined role play
- preview screen
- published card

This may combine character + setting into one image. It is helpful, but not required for V1.

---

### 18.3 Recommended V1 visual modes

Each role play should support a simple visual mode setting:

- `none`
- `character_portrait_only`
- `portrait_and_scenario_cover`
- `custom_images`

This keeps visual configuration simple and avoids slowing down authors who do not care about images.

---

### 18.4 Asset generation rules

#### Character Portrait generation
Generate from structured character fields such as:
- role
- approximate age range
- gender presentation if explicitly provided
- attire
- industry context
- emotional baseline
- personality traits
- realism/style preference

Portrait prompt goal:
- visually consistent
- professional
- emotionally readable
- reusable across scenarios

#### Scenario Cover generation
Generate from structured scenario fields such as:
- location
- business context
- time of day
- emotional tone
- industry
- realism/style preference

Scene prompt goal:
- clear environment
- readable situation tone
- not cluttered
- usable as a background or cover

#### Role Play Cover generation
Generate from:
- character portrait metadata
- scenario setting metadata
- role play title and tone

Use only when useful. This should not be required for publishing.

---

### 18.5 What not to build in V1

Avoid these for the first version:
- dynamic scene updates during live conversation
- image changes per turn
- full-body animated avatars
- lip sync
- emotion-by-emotion portrait regeneration
- branching image sequences
- comic-strip conversation rendering

Those features add cost and complexity without improving the core training value enough.

---

### 18.6 Consistency strategy

The system should avoid one-off, random image prompts.

Instead, prompts should be derived from structured metadata so assets can be regenerated consistently.

Suggested approach:

1. store normalized visual descriptors on each component
2. derive prompts from those descriptors
3. store the final prompt used for each generated image
4. allow regeneration from same prompt or revised prompt

This makes it easier to:
- refresh assets later
- maintain library consistency
- migrate between image models
- support author edits without losing the visual concept

---

### 18.7 Suggested data schema

#### VisualAsset
```ts
export interface VisualAsset {
  id: string;
  type: "character_portrait" | "scenario_cover" | "role_play_cover";
  source: "generated" | "uploaded";
  status: "pending" | "ready" | "failed";
  storageUrl?: string;
  thumbnailUrl?: string;
  altText?: string;
  width?: number;
  height?: number;
  stylePreset?: string;
  promptText?: string;
  promptVersion?: number;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}
```

#### CharacterVisualProfile
```ts
export interface CharacterVisualProfile {
  ageRange?: string;
  attire?: string;
  industryContext?: string;
  emotionalBaseline?: string;
  personalityKeywords?: string[];
  realismStyle?: "photoreal" | "illustrated" | "semi_realistic";
  referenceImageAssetId?: string;
}
```

#### ScenarioVisualProfile
```ts
export interface ScenarioVisualProfile {
  location?: string;
  environmentType?: string;
  timeOfDay?: string;
  tone?: string;
  industryContext?: string;
  realismStyle?: "photoreal" | "illustrated" | "semi_realistic";
  referenceImageAssetId?: string;
}
```

#### RolePlayVisualSettings
```ts
export interface RolePlayVisualSettings {
  visualMode: "none" | "character_portrait_only" | "portrait_and_scenario_cover" | "custom_images";
  characterPortraitAssetId?: string;
  scenarioCoverAssetId?: string;
  rolePlayCoverAssetId?: string;
  useGeneratedDefaults: boolean;
}
```

---

### 18.8 Character image prompt template example

```ts
export function buildCharacterPortraitPrompt(character, visualProfile) {
  return [
    `Create a professional portrait of ${character.name}, who is a ${character.role}.`,
    `Personality: ${character.personality}.`,
    `Emotional baseline: ${character.emotionalBaseline}.`,
    visualProfile?.ageRange ? `Approximate age range: ${visualProfile.ageRange}.` : null,
    visualProfile?.attire ? `Attire: ${visualProfile.attire}.` : null,
    visualProfile?.industryContext ? `Industry context: ${visualProfile.industryContext}.` : null,
    visualProfile?.realismStyle ? `Visual style: ${visualProfile.realismStyle}.` : null,
    `Head-and-shoulders portrait, clean background, expressive face, suitable for workplace training software.`,
  ].filter(Boolean).join("
");
}
```

### 18.9 Scenario image prompt template example

```ts
export function buildScenarioCoverPrompt(scenario, visualProfile) {
  return [
    `Create a cover image for a workplace training scenario titled "${scenario.title}".`,
    `Situation: ${scenario.situation}.`,
    scenario.businessContext ? `Business context: ${scenario.businessContext}.` : null,
    visualProfile?.location ? `Location: ${visualProfile.location}.` : null,
    visualProfile?.environmentType ? `Environment type: ${visualProfile.environmentType}.` : null,
    visualProfile?.timeOfDay ? `Time of day: ${visualProfile.timeOfDay}.` : null,
    visualProfile?.tone ? `Emotional tone: ${visualProfile.tone}.` : null,
    visualProfile?.industryContext ? `Industry context: ${visualProfile.industryContext}.` : null,
    visualProfile?.realismStyle ? `Visual style: ${visualProfile.realismStyle}.` : null,
    `Wide composition, clean readable scene, suitable as a role-play cover image for workplace training.`,
  ].filter(Boolean).join("
");
}
```

---

### 18.10 UI recommendations

Authoring UI should include:
- visual mode selector
- preview thumbnails
- regenerate image button
- upload custom image option
- edit prompt option for advanced users

Learner UI should use images mainly on:
- role play launch screen
- character intro card
- completion/report view

Images should be present but visually secondary to the voice interaction.

---

### 18.11 Operational considerations

Track:
- generation cost per asset
- generation failure rate
- average author regeneration count
- image usage rate by role play
- image impact on learner completion / engagement

This will help determine whether visuals are actually improving the product or just burning tokens in a stylish pile.

---

## 19. Recommended Backend Services

Suggested service split:

### 18.1 Authoring Service
Handles:
- prompt/doc ingestion
- generation of coach/character/scenario/evaluation
- library search and dedupe

### 18.2 Role Play Runtime Service
Handles:
- session creation
- session config generation
- security and ephemeral secrets
- runtime event logging

### 18.3 Evaluation Service
Handles:
- transcript assembly
- evaluation prompt construction
- model call
- result normalization

### 18.4 Reporting / Integration Service
Handles:
- SCORM payload shaping
- xAPI statement emission
- manager dashboard reads

---

## 20. Node.js Example — Create Realtime Client Secret

```js
// server/routes/realtime.js
import express from 'express';

const router = express.Router();

router.post('/client-secret', async (req, res) => {
  const { rolePlayRuntimeConfig } = req.body;

  const response = await fetch('https://api.openai.com/v1/realtime/client_secrets', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      session: {
        type: 'realtime',
        model: 'gpt-realtime-1.5',
        audio: {
          output: {
            voice: rolePlayRuntimeConfig.voice || 'marin',
          },
        },
        instructions: rolePlayRuntimeConfig.instructions,
      },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    return res.status(500).json({ error: text });
  }

  const data = await response.json();
  res.json(data);
});

export default router;
```

---

## 21. Browser Example — WebRTC Connection

```js
async function startRealtimeSession() {
  const secretRes = await fetch('/api/realtime/client-secret', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      rolePlayRuntimeConfig: {
        voice: 'marin',
        instructions: buildRealtimeInstructions(),
      },
    }),
  });

  const secretData = await secretRes.json();
  const ephemeralKey = secretData.value;

  const pc = new RTCPeerConnection();
  const audioEl = document.createElement('audio');
  audioEl.autoplay = true;

  pc.ontrack = (event) => {
    audioEl.srcObject = event.streams[0];
  };

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  for (const track of stream.getTracks()) {
    pc.addTrack(track, stream);
  }

  const dc = pc.createDataChannel('oai-events');
  dc.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    console.log('Realtime event:', msg);
  };

  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);

  const sdpResponse = await fetch('https://api.openai.com/v1/realtime/calls', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${ephemeralKey}`,
      'Content-Type': 'application/sdp',
    },
    body: offer.sdp,
  });

  const answerSdp = await sdpResponse.text();
  await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });

  return { pc, dc };
}
```

---

## 22. Vue 3 Example — `<script setup>` Learner Session Component

```vue
<script setup>
import { ref, onBeforeUnmount } from 'vue';

const status = ref('idle');
const transcript = ref([]);
let session = null;

function buildRealtimeInstructions() {
  return [
    'You are roleplaying as Jordan Hale, a frustrated customer.',
    'Stay fully in character.',
    'Do not coach the learner.',
    'The learner is a support associate handling a late return request.',
    'The store policy allows returns within 30 days with proof of purchase.',
    'The customer bought the item 45 days ago and wants a refund.',
    'Be realistic, conversational, and mildly frustrated.',
  ].join('\n');
}

async function startSession() {
  status.value = 'connecting';

  session = await startRealtimeSession(buildRealtimeInstructions(), (event) => {
    if (event.type === 'response.output_audio_transcript.delta' && event.delta) {
      transcript.value.push({ speaker: 'ai', text: event.delta });
    }

    if (event.type === 'conversation.item.input_audio_transcription.completed') {
      transcript.value.push({ speaker: 'learner', text: event.transcript });
    }
  });

  status.value = 'live';
}

async function endSession() {
  status.value = 'ending';
  await fetch('/api/session/complete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript: transcript.value }),
  });
  status.value = 'done';
}

onBeforeUnmount(() => {
  if (session?.pc) {
    session.pc.close();
  }
});

async function startRealtimeSession(instructions, onEvent) {
  const res = await fetch('/api/realtime/client-secret', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      rolePlayRuntimeConfig: {
        voice: 'marin',
        instructions,
      },
    }),
  });

  const secret = await res.json();

  const pc = new RTCPeerConnection();
  const dc = pc.createDataChannel('oai-events');
  dc.onmessage = (e) => onEvent(JSON.parse(e.data));

  const audioEl = new Audio();
  audioEl.autoplay = true;
  pc.ontrack = (event) => {
    audioEl.srcObject = event.streams[0];
  };

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  stream.getTracks().forEach(track => pc.addTrack(track, stream));

  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);

  const sdpRes = await fetch('https://api.openai.com/v1/realtime/calls', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secret.value}`,
      'Content-Type': 'application/sdp',
    },
    body: offer.sdp,
  });

  const answerSdp = await sdpRes.text();
  await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });

  return { pc, dc };
}
</script>

<template>
  <div class="p-4 space-y-4">
    <div class="flex gap-2">
      <button @click="startSession" :disabled="status !== 'idle'">Start</button>
      <button @click="endSession" :disabled="status !== 'live'">End</button>
    </div>

    <p>Status: {{ status }}</p>

    <div class="space-y-2">
      <div v-for="(line, index) in transcript" :key="index">
        <strong>{{ line.speaker }}:</strong> {{ line.text }}
      </div>
    </div>
  </div>
</template>
```

---

## 23. Evaluation Service Example

```js
export async function evaluateSession({ transcript, scenario, evaluation, sourceMaterialText }) {
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-5-mini',
      input: [
        {
          role: 'system',
          content: [
            {
              type: 'input_text',
              text: [
                'You evaluate learner role-play transcripts.',
                'Return valid JSON only.',
                'Use the provided schema exactly.',
                'Ground your conclusions in the transcript and source material.',
              ].join('\n'),
            },
          ],
        },
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: JSON.stringify({
                scenario,
                evaluationPrompt: evaluation.freeformPrompt,
                sourceMaterialText,
                transcript,
                schema: {
                  overallScore: 'number',
                  pass: 'boolean',
                  summary: 'string',
                  strengths: ['string'],
                  missedOpportunities: ['string'],
                  criteriaResults: [
                    {
                      criterion: 'string',
                      score: 'number',
                      passed: 'boolean',
                      feedback: 'string',
                      evidence: ['string'],
                    },
                  ],
                },
              }),
            },
          ],
        },
      ],
    }),
  });

  const json = await response.json();
  const text = json.output?.[0]?.content?.[0]?.text || '{}';
  return JSON.parse(text);
}
```

---

## 24. Prompt QA Example

```js
export async function reviewEvaluationPrompt({ freeformPrompt, sourceMaterialText }) {
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-5-nano',
      input: `Review this author evaluation prompt for clarity, specificity, grounding, and scoreability.\n\nPrompt:\n${freeformPrompt}\n\nSource material:\n${sourceMaterialText || '(none)'}`,
    }),
  });

  return response.json();
}
```

---

## 25. UI Screen List

### Authoring
- Role Play Library
- Create Role Play
- Start from Library
- Start from Docs / Prompt
- AI Generation Review
- Edit Coach
- Edit Character
- Edit Scenario
- Edit Evaluation Guidance
- Preview Role Play
- Publish Role Play

### Learner
- Role Play Launch Screen
- Voice Session Screen
- Session Complete Screen
- Feedback Screen
- Retry Screen

### Manager/Admin
- Session Report
- Transcript Viewer
- Analytics Dashboard
- Role Play Performance Report
- Integration Logs

---

## 26. Suggested V1 Scope

### Include
- manual coach/character/scenario assembly
- doc/prompt-based generation
- Realtime voice conversation with one AI character
- post-session evaluation
- feedback only / score+feedback / pass-fail+feedback
- result export contract for SCORM/xAPI
- session transcripts and admin review

### Exclude for now
- visual branching editor
- multi-party live role plays
- adaptive campaign engine
- deep competency graphs
- live rubric authoring suite
- complex multiplayer simulation logic

---

## 27. Success Metrics

### Product metrics
- time to publish first role play
- author completion rate
- learner session completion rate
- retry rate
- average author edits after AI generation
- evaluation prompt quality improvement rate

### Learning metrics
- learner improvement between attempts
- evaluator confidence / consistency
- pass/fail trend by scenario
- common missed opportunities

---

## 28. Risks and Mitigations

## 27.1 Risk: character feels robotic
Mitigation:
- stronger prompt design
- cleaner scenario context
- emotional continuity rules
- realistic resistance and goals

## 27.2 Risk: evaluation feels arbitrary
Mitigation:
- source-grounded evaluation
- prompt QA layer
- structured JSON schema
- evidence snippets in output

## 27.3 Risk: authoring becomes bloated
Mitigation:
- protect V1 scope
- keep main path to 3 building blocks + optional evaluation
- use AI to generate complexity instead of exposing it in forms

## 27.4 Risk: library becomes messy
Mitigation:
- dedupe matching
- tagging
- archive and versioning

---

## 29. Final Recommendation

Build the product around one clear promise:

**Create realistic AI voice role plays by combining a coach, a character, and a scenario — or by uploading source material and letting AI build the simulation for you.**

The winning version of this product is not a giant authoring system.
It is a fast practice engine.

Keep the setup light.
Keep the conversation natural.
Keep the evaluation grounded.
Keep the architecture separated between live roleplay and post-session judgment.

That is the version that has a real shot at being useful and scalable.

