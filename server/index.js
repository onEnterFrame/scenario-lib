import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import coachesRouter from './routes/coaches.js';
import charactersRouter from './routes/characters.js';
import scenariosRouter from './routes/scenarios.js';
import evaluationGuidancesRouter from './routes/evaluationGuidances.js';
import rolePlaysRouter from './routes/rolePlays.js';
import sessionsRouter from './routes/sessions.js';
import realtimeRouter from './routes/realtime.js';
import generateRouter from './routes/generate.js';
import promptQaRouter from './routes/promptQa.js';
import sourceMaterialsRouter from './routes/sourceMaterials.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/coaches', coachesRouter);
app.use('/api/characters', charactersRouter);
app.use('/api/scenarios', scenariosRouter);
app.use('/api/evaluation-guidances', evaluationGuidancesRouter);
app.use('/api/role-plays', rolePlaysRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/realtime', realtimeRouter);
app.use('/api/generate', generateRouter);
app.use('/api/prompt-qa', promptQaRouter);
app.use('/api/source-materials', sourceMaterialsRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Scenario-lib server running on port ${PORT}`);
});

export default app;
