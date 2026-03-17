import { Router } from 'express';
import supabase from '../lib/supabase.js';

const router = Router();

// GET / - List all role plays, supports ?status= filter
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;

    let query = supabase
      .from('role_plays')
      .select('*')
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error listing role plays:', err);
    res.status(500).json({ error: 'Failed to list role plays' });
  }
});

// GET /:id - Get a single role play
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('role_plays')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Role play not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error getting role play:', err);
    res.status(500).json({ error: 'Failed to get role play' });
  }
});

// POST / - Create a new role play
router.post('/', async (req, res) => {
  try {
    const {
      title,
      description,
      coach_id,
      character_id,
      scenario_id,
      evaluation_guidance_id,
      status,
      published_version,
      settings,
    } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const { data, error } = await supabase
      .from('role_plays')
      .insert({
        title,
        description,
        coach_id,
        character_id,
        scenario_id,
        evaluation_guidance_id,
        status: status || 'draft',
        published_version: published_version || 0,
        settings,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(201).json(data);
  } catch (err) {
    console.error('Error creating role play:', err);
    res.status(500).json({ error: 'Failed to create role play' });
  }
});

// PUT /:id - Update a role play
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      coach_id,
      character_id,
      scenario_id,
      evaluation_guidance_id,
      status,
      settings,
    } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const { data, error } = await supabase
      .from('role_plays')
      .update({
        title,
        description,
        coach_id,
        character_id,
        scenario_id,
        evaluation_guidance_id,
        status,
        settings,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Role play not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error updating role play:', err);
    res.status(500).json({ error: 'Failed to update role play' });
  }
});

// DELETE /:id - Delete a role play
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('role_plays')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(204).send();
  } catch (err) {
    console.error('Error deleting role play:', err);
    res.status(500).json({ error: 'Failed to delete role play' });
  }
});

// POST /:id/publish - Publish a role play
router.post('/:id/publish', async (req, res) => {
  try {
    const { id } = req.params;

    // Fetch current role play to get published_version
    const { data: existing, error: fetchError } = await supabase
      .from('role_plays')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return res.status(404).json({ error: 'Role play not found' });
      }
      return res.status(500).json({ error: fetchError.message });
    }

    // Validate that the role play has all required components
    if (!existing.coach_id || !existing.character_id || !existing.scenario_id) {
      return res.status(400).json({
        error: 'Role play must have a coach, character, and scenario before publishing',
      });
    }

    const newVersion = (existing.published_version || 0) + 1;

    const { data, error } = await supabase
      .from('role_plays')
      .update({
        status: 'published',
        published_version: newVersion,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error publishing role play:', err);
    res.status(500).json({ error: 'Failed to publish role play' });
  }
});

export default router;
