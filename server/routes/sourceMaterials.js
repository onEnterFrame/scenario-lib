import { Router } from 'express';
import supabase from '../lib/supabase.js';

const router = Router();

// GET / - List all source materials
router.get('/', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('source_materials')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error listing source materials:', err);
    res.status(500).json({ error: 'Failed to list source materials' });
  }
});

// GET /:id - Get a single source material
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('source_materials')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ error: 'Source material not found' });
      }
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    console.error('Error getting source material:', err);
    res.status(500).json({ error: 'Failed to get source material' });
  }
});

// POST / - Create a new source material
router.post('/', async (req, res) => {
  try {
    const { title, content, file_name, file_type, source_url } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const { data, error } = await supabase
      .from('source_materials')
      .insert({
        title,
        content,
        file_name,
        file_type,
        source_url,
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(201).json(data);
  } catch (err) {
    console.error('Error creating source material:', err);
    res.status(500).json({ error: 'Failed to create source material' });
  }
});

// DELETE /:id - Delete a source material
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('source_materials')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.status(204).send();
  } catch (err) {
    console.error('Error deleting source material:', err);
    res.status(500).json({ error: 'Failed to delete source material' });
  }
});

export default router;
