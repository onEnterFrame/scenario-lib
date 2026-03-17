import { Router } from 'express';
import { reviewPrompt } from '../services/promptQaService.js';

const router = Router();

// POST /review - Review evaluation prompt quality
router.post('/review', async (req, res) => {
  try {
    const { freeformPrompt, sourceMaterialText } = req.body;

    if (!freeformPrompt) {
      return res.status(400).json({ error: 'freeformPrompt is required' });
    }

    const result = await reviewPrompt({ freeformPrompt, sourceMaterialText });
    res.json(result);
  } catch (err) {
    console.error('Error reviewing prompt:', err);
    res.status(500).json({ error: 'Failed to review prompt' });
  }
});

export default router;
