import { Router } from 'express';
import { generateFromDocs } from '../services/generatorService.js';
import openai from '../lib/openai.js';

const router = Router();

// POST /from-docs - Generate all building blocks from source documents
router.post('/from-docs', async (req, res) => {
  try {
    const { text, prompt, industry, targetAudience } = req.body;

    if (!text && !prompt) {
      return res.status(400).json({ error: 'Either text or prompt is required' });
    }

    const result = await generateFromDocs({ text, prompt, industry, targetAudience });
    res.json(result);
  } catch (err) {
    console.error('Error generating from docs:', err);
    res.status(500).json({ error: 'Failed to generate content from documents' });
  }
});

// POST /coach - Generate a single coach from prompt
router.post('/coach', async (req, res) => {
  try {
    const { prompt, industry, targetAudience } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are an expert instructional designer specializing in role-play learning experiences.
Generate a coach profile as JSON with these exact fields:
{
  "name": "string - the coach's name",
  "description": "string - brief description of the coach",
  "personality": "string - personality traits and demeanor",
  "coaching_style": "string - how they coach (e.g., Socratic, directive, supportive)",
  "feedback_approach": "string - how they deliver feedback (e.g., sandwich method, direct, reflective)",
  "prompt_template": "string - a prompt template for the coach's behavior"
}
${industry ? `Industry context: ${industry}` : ''}
${targetAudience ? `Target audience: ${targetAudience}` : ''}`,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const coach = JSON.parse(response.choices[0].message.content);
    res.json(coach);
  } catch (err) {
    console.error('Error generating coach:', err);
    res.status(500).json({ error: 'Failed to generate coach' });
  }
});

// POST /character - Generate a single character from prompt
router.post('/character', async (req, res) => {
  try {
    const { prompt, industry, targetAudience } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are an expert instructional designer specializing in role-play learning experiences.
Generate a character profile as JSON with these exact fields:
{
  "name": "string - the character's name",
  "role": "string - their professional role or title",
  "personality": "string - personality traits",
  "goals": "array of strings - what the character wants to achieve",
  "frustrations": "array of strings - what frustrates them",
  "objections": "array of strings - common objections they raise",
  "emotional_baseline": "string - their default emotional state",
  "escalation_style": "string - how they escalate when frustrated",
  "communication_style": "string - how they prefer to communicate",
  "backstory": "string - brief background about the character",
  "prompt_template": "string - a prompt template for the character's behavior"
}
${industry ? `Industry context: ${industry}` : ''}
${targetAudience ? `Target audience: ${targetAudience}` : ''}`,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const character = JSON.parse(response.choices[0].message.content);
    res.json(character);
  } catch (err) {
    console.error('Error generating character:', err);
    res.status(500).json({ error: 'Failed to generate character' });
  }
});

// POST /scenario - Generate a single scenario from prompt
router.post('/scenario', async (req, res) => {
  try {
    const { prompt, industry, targetAudience } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are an expert instructional designer specializing in role-play learning experiences.
Generate a scenario as JSON with these exact fields:
{
  "title": "string - scenario title",
  "description": "string - brief description",
  "situation": "string - the specific situation the learner finds themselves in",
  "important_facts": "array of strings - key facts the learner should know",
  "constraints": "array of strings - rules or limitations in this scenario",
  "business_context": "string - the business/organizational context",
  "success_criteria": "array of strings - what success looks like",
  "prompt_template": "string - a prompt template for the scenario context"
}
${industry ? `Industry context: ${industry}` : ''}
${targetAudience ? `Target audience: ${targetAudience}` : ''}`,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const scenario = JSON.parse(response.choices[0].message.content);
    res.json(scenario);
  } catch (err) {
    console.error('Error generating scenario:', err);
    res.status(500).json({ error: 'Failed to generate scenario' });
  }
});

export default router;
