import { Router } from 'express';
import supabase from '../lib/supabase.js';
import { evaluateSession } from '../services/evaluator.js';

const router = Router();

// GET / - List sessions, supports ?rolePlayId= and ?learnerId= filters
router.get('/', async (req, res) => {
  try {
    const { rolePlayId, learnerId } = req.query;

    let query = supabase
      .from('sessions')
      .select('*')
      .order('created_at', { ascending: false });

    if (rolePlayId) {
      query = query.eq('role_play_id', rolePlayId);
    }

    if (learnerId) {
      query = query.eq('learner_id', learnerId);
    }

    const { data, error } = await query;

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error listing sessions:', err);
    res.status(500).json({ error: 'Failed to list sessions' });
  }
});

// GET /:id - Get session with evaluation results
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Session not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error getting session:', err);
    res.status(500).json({ error: 'Failed to get session' });
  }
});

// POST / - Create a new session
router.post('/', async (req, res) => {
  try {
    const { role_play_id, learner_id } = req.body;

    if (!role_play_id) {
      return res.status(400).json({ error: 'role_play_id is required' });
    }

    if (!learner_id) {
      return res.status(400).json({ error: 'learner_id is required' });
    }

    // Verify the role play exists
    const { data: rolePlay, error: rpError } = await supabase
      .from('role_plays')
      .select('id')
      .eq('id', role_play_id)
      .single();

    if (rpError || !rolePlay) {
      return res.status(404).json({ error: 'Role play not found' });
    }

    const { data, error } = await supabase
      .from('sessions')
      .insert({
        role_play_id,
        learner_id,
        status: 'active',
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(201).json(data);
  } catch (err) {
    console.error('Error creating session:', err);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// POST /:id/complete - Complete session with transcript, trigger evaluation
router.post('/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;
    const { transcript } = req.body;

    if (!transcript) {
      return res.status(400).json({ error: 'Transcript is required' });
    }

    // Fetch the session
    const { data: session, error: sessionError } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', id)
      .single();

    if (sessionError) {
      if (sessionError.code === 'PGRST116') {
        return res.status(404).json({ error: 'Session not found' });
      }
      return res.status(500).json({ error: sessionError.message });
    }

    // Fetch the role play with related data
    const { data: rolePlay, error: rpError } = await supabase
      .from('role_plays')
      .select('*, evaluation_guidance_id')
      .eq('id', session.role_play_id)
      .single();

    if (rpError) {
      return res.status(500).json({ error: 'Failed to load role play data' });
    }

    // Fetch the scenario
    const { data: scenario, error: scenarioError } = await supabase
      .from('scenarios')
      .select('*')
      .eq('id', rolePlay.scenario_id)
      .single();

    if (scenarioError) {
      return res.status(500).json({ error: 'Failed to load scenario data' });
    }

    // Fetch evaluation guidance if it exists
    let evaluationGuidance = null;
    if (rolePlay.evaluation_guidance_id) {
      const { data: eg, error: egError } = await supabase
        .from('evaluation_guidances')
        .select('*')
        .eq('id', rolePlay.evaluation_guidance_id)
        .single();

      if (!egError) {
        evaluationGuidance = eg;
      }
    }

    // Run evaluation
    const evaluationResult = await evaluateSession({
      transcript,
      scenario,
      evaluationGuidance,
      sourceMaterialText: evaluationGuidance?.source_material_text || '',
    });

    // Update session with transcript and evaluation results
    const { data: updatedSession, error: updateError } = await supabase
      .from('sessions')
      .update({
        transcript,
        evaluation_result: evaluationResult,
        status: 'completed',
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      return res.status(500).json({ error: updateError.message });
    }

    res.json(updatedSession);
  } catch (err) {
    console.error('Error completing session:', err);
    res.status(500).json({ error: 'Failed to complete session' });
  }
});

export default router;
