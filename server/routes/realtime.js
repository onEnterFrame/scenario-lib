import { Router } from 'express';
import supabase from '../lib/supabase.js';
import openai from '../lib/openai.js';
import { composeRuntimeInstructions } from '../services/promptComposer.js';

const router = Router();

// POST /client-secret - Get ephemeral client secret for OpenAI Realtime API
router.post('/client-secret', async (req, res) => {
  try {
    const { rolePlayId } = req.body;

    if (!rolePlayId) {
      return res.status(400).json({ error: 'rolePlayId is required' });
    }

    // Load the role play
    const { data: rolePlay, error: rpError } = await supabase
      .from('role_plays')
      .select('*')
      .eq('id', rolePlayId)
      .single();

    if (rpError || !rolePlay) {
      return res.status(404).json({ error: 'Role play not found' });
    }

    // Load coach, character, and scenario in parallel
    const [coachResult, characterResult, scenarioResult] = await Promise.all([
      rolePlay.coach_id
        ? supabase.from('coaches').select('*').eq('id', rolePlay.coach_id).single()
        : { data: null, error: null },
      rolePlay.character_id
        ? supabase.from('characters').select('*').eq('id', rolePlay.character_id).single()
        : { data: null, error: null },
      rolePlay.scenario_id
        ? supabase.from('scenarios').select('*').eq('id', rolePlay.scenario_id).single()
        : { data: null, error: null },
    ]);

    if (coachResult.error) {
      return res.status(500).json({ error: 'Failed to load coach data' });
    }
    if (characterResult.error) {
      return res.status(500).json({ error: 'Failed to load character data' });
    }
    if (scenarioResult.error) {
      return res.status(500).json({ error: 'Failed to load scenario data' });
    }

    const coach = coachResult.data;
    const character = characterResult.data;
    const scenario = scenarioResult.data;

    if (!character) {
      return res.status(400).json({ error: 'Role play must have a character assigned' });
    }

    // Compose the runtime instructions
    const composedInstructions = composeRuntimeInstructions(coach, character, scenario);

    // Call OpenAI Realtime Sessions API
    const response = await fetch('https://api.openai.com/v1/realtime/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-realtime-preview',
        voice: 'alloy',
        instructions: composedInstructions,
        input_audio_transcription: { model: 'gpt-4o-mini-transcribe' },
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error('OpenAI Realtime API error:', response.status, errorBody);
      return res.status(502).json({ error: 'Failed to create realtime session' });
    }

    const sessionData = await response.json();

    res.json({
      client_secret: sessionData.client_secret,
      session_id: sessionData.id,
    });
  } catch (err) {
    console.error('Error creating realtime session:', err);
    res.status(500).json({ error: 'Failed to create realtime session' });
  }
});

export default router;
