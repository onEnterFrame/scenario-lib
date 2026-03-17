import { Router } from 'express';
import supabase from '../lib/supabase.js';

const router = Router();

// GET / - List all scenarios
router.get('/', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('scenarios')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error listing scenarios:', err);
    res.status(500).json({ error: 'Failed to list scenarios' });
  }
});

// GET /:id - Get a single scenario
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('scenarios')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Scenario not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error getting scenario:', err);
    res.status(500).json({ error: 'Failed to get scenario' });
  }
});

// POST / - Create a new scenario
router.post('/', async (req, res) => {
  try {
    const {
      title,
      description,
      situation,
      important_facts,
      constraints,
      business_context,
      success_criteria,
      prompt_template,
    } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const { data, error } = await supabase
      .from('scenarios')
      .insert({
        title,
        description,
        situation,
        important_facts,
        constraints,
        business_context,
        success_criteria,
        prompt_template,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(201).json(data);
  } catch (err) {
    console.error('Error creating scenario:', err);
    res.status(500).json({ error: 'Failed to create scenario' });
  }
});

// PUT /:id - Update a scenario
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      situation,
      important_facts,
      constraints,
      business_context,
      success_criteria,
      prompt_template,
    } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const { data, error } = await supabase
      .from('scenarios')
      .update({
        title,
        description,
        situation,
        important_facts,
        constraints,
        business_context,
        success_criteria,
        prompt_template,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Scenario not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error updating scenario:', err);
    res.status(500).json({ error: 'Failed to update scenario' });
  }
});

// DELETE /:id - Delete a scenario
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('scenarios')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(204).send();
  } catch (err) {
    console.error('Error deleting scenario:', err);
    res.status(500).json({ error: 'Failed to delete scenario' });
  }
});

export default router;
