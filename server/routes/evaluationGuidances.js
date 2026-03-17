import { Router } from 'express';
import supabase from '../lib/supabase.js';

const router = Router();

// GET / - List all evaluation guidances
router.get('/', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('evaluation_guidances')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error listing evaluation guidances:', err);
    res.status(500).json({ error: 'Failed to list evaluation guidances' });
  }
});

// GET /:id - Get a single evaluation guidance
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('evaluation_guidances')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Evaluation guidance not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error getting evaluation guidance:', err);
    res.status(500).json({ error: 'Failed to get evaluation guidance' });
  }
});

// POST / - Create a new evaluation guidance
router.post('/', async (req, res) => {
  try {
    const {
      title,
      description,
      criteria,
      scoring_rubric,
      pass_threshold,
      freeform_prompt,
      source_material_text,
      prompt_template,
    } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const { data, error } = await supabase
      .from('evaluation_guidances')
      .insert({
        title,
        description,
        criteria,
        scoring_rubric,
        pass_threshold,
        freeform_prompt,
        source_material_text,
        prompt_template,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(201).json(data);
  } catch (err) {
    console.error('Error creating evaluation guidance:', err);
    res.status(500).json({ error: 'Failed to create evaluation guidance' });
  }
});

// PUT /:id - Update an evaluation guidance
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      criteria,
      scoring_rubric,
      pass_threshold,
      freeform_prompt,
      source_material_text,
      prompt_template,
    } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const { data, error } = await supabase
      .from('evaluation_guidances')
      .update({
        title,
        description,
        criteria,
        scoring_rubric,
        pass_threshold,
        freeform_prompt,
        source_material_text,
        prompt_template,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Evaluation guidance not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error updating evaluation guidance:', err);
    res.status(500).json({ error: 'Failed to update evaluation guidance' });
  }
});

// DELETE /:id - Delete an evaluation guidance
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('evaluation_guidances')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(204).send();
  } catch (err) {
    console.error('Error deleting evaluation guidance:', err);
    res.status(500).json({ error: 'Failed to delete evaluation guidance' });
  }
});

export default router;
