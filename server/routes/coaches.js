import { Router } from 'express';
import supabase from '../lib/supabase.js';

const router = Router();

// GET / - List all coaches
router.get('/', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('coaches')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error listing coaches:', err);
    res.status(500).json({ error: 'Failed to list coaches' });
  }
});

// GET /:id - Get a single coach
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('coaches')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Coach not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error getting coach:', err);
    res.status(500).json({ error: 'Failed to get coach' });
  }
});

// POST / - Create a new coach
router.post('/', async (req, res) => {
  try {
    const { name, description, personality, coaching_style, feedback_approach, prompt_template } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const { data, error } = await supabase
      .from('coaches')
      .insert({
        name,
        description,
        personality,
        coaching_style,
        feedback_approach,
        prompt_template,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(201).json(data);
  } catch (err) {
    console.error('Error creating coach:', err);
    res.status(500).json({ error: 'Failed to create coach' });
  }
});

// PUT /:id - Update a coach
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, personality, coaching_style, feedback_approach, prompt_template } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const { data, error } = await supabase
      .from('coaches')
      .update({
        name,
        description,
        personality,
        coaching_style,
        feedback_approach,
        prompt_template,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Coach not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error updating coach:', err);
    res.status(500).json({ error: 'Failed to update coach' });
  }
});

// DELETE /:id - Delete a coach
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('coaches')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(204).send();
  } catch (err) {
    console.error('Error deleting coach:', err);
    res.status(500).json({ error: 'Failed to delete coach' });
  }
});

export default router;
