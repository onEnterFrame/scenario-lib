import { Router } from 'express';
import supabase from '../lib/supabase.js';

const router = Router();

// GET / - List all characters
router.get('/', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('characters')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error listing characters:', err);
    res.status(500).json({ error: 'Failed to list characters' });
  }
});

// GET /:id - Get a single character
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('characters')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Character not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error getting character:', err);
    res.status(500).json({ error: 'Failed to get character' });
  }
});

// POST / - Create a new character
router.post('/', async (req, res) => {
  try {
    const {
      name,
      role,
      personality,
      goals,
      frustrations,
      objections,
      emotional_baseline,
      escalation_style,
      communication_style,
      backstory,
      prompt_template,
    } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const { data, error } = await supabase
      .from('characters')
      .insert({
        name,
        role,
        personality,
        goals,
        frustrations,
        objections,
        emotional_baseline,
        escalation_style,
        communication_style,
        backstory,
        prompt_template,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(201).json(data);
  } catch (err) {
    console.error('Error creating character:', err);
    res.status(500).json({ error: 'Failed to create character' });
  }
});

// PUT /:id - Update a character
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      role,
      personality,
      goals,
      frustrations,
      objections,
      emotional_baseline,
      escalation_style,
      communication_style,
      backstory,
      prompt_template,
    } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const { data, error } = await supabase
      .from('characters')
      .update({
        name,
        role,
        personality,
        goals,
        frustrations,
        objections,
        emotional_baseline,
        escalation_style,
        communication_style,
        backstory,
        prompt_template,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Character not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error updating character:', err);
    res.status(500).json({ error: 'Failed to update character' });
  }
});

// DELETE /:id - Delete a character
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('characters')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(204).send();
  } catch (err) {
    console.error('Error deleting character:', err);
    res.status(500).json({ error: 'Failed to delete character' });
  }
});

export default router;
