import openai from '../lib/openai.js';

/**
 * Generates all four building blocks (coach, character, scenario, evaluationGuidance)
 * from source documents and/or a prompt.
 *
 * @param {object} params
 * @param {string} [params.text] - Source document text
 * @param {string} [params.prompt] - Freeform instructions for generation
 * @param {string} [params.industry] - Industry context
 * @param {string} [params.targetAudience] - Target learner audience
 * @returns {Promise<object>} Generated building blocks
 */
export async function generateFromDocs({ text, prompt, industry, targetAudience }) {
  const systemMessage = `You are an expert instructional designer who creates role-play learning simulations.
Given source material and/or instructions, generate all four building blocks for a role-play scenario.

You MUST respond with valid JSON matching this exact schema:
{
  "coach": {
    "name": "string",
    "description": "string",
    "personality": "string",
    "coaching_style": "string",
    "feedback_approach": "string",
    "prompt_template": "string"
  },
  "character": {
    "name": "string",
    "role": "string",
    "personality": "string",
    "goals": ["string"],
    "frustrations": ["string"],
    "objections": ["string"],
    "emotional_baseline": "string",
    "escalation_style": "string",
    "communication_style": "string",
    "backstory": "string",
    "prompt_template": "string"
  },
  "scenario": {
    "title": "string",
    "description": "string",
    "situation": "string",
    "important_facts": ["string"],
    "constraints": ["string"],
    "business_context": "string",
    "success_criteria": ["string"],
    "prompt_template": "string"
  },
  "evaluationGuidance": {
    "title": "string",
    "description": "string",
    "criteria": [
      {
        "name": "string",
        "description": "string",
        "weight": "number 0-1"
      }
    ],
    "scoring_rubric": "string describing the scoring approach",
    "pass_threshold": "number 0-100",
    "freeform_prompt": "string - detailed evaluation instructions",
    "source_material_text": "string - key excerpts from source material relevant to evaluation"
  }
}

Guidelines:
- The character should be realistic and challenging but fair.
- The scenario should be specific enough to guide a focused conversation.
- The evaluation criteria should be measurable and observable in conversation.
- The coach should complement the scenario with an appropriate coaching style.
- All prompt_template fields should contain detailed instructions for AI behavior.
- Make the character's personality, objections, and escalation style create a realistic challenge.
${industry ? `- Industry context: ${industry}` : ''}
${targetAudience ? `- Target audience: ${targetAudience}` : ''}`;

  let userMessage = '';

  if (text) {
    userMessage += `Source Material:\n---\n${text}\n---\n\n`;
  }

  if (prompt) {
    userMessage += `Additional Instructions:\n${prompt}`;
  }

  if (!userMessage.trim()) {
    userMessage = 'Generate a general-purpose professional skills role-play scenario.';
  }

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    temperature: 0.7,
    messages: [
      { role: 'system', content: systemMessage },
      { role: 'user', content: userMessage },
    ],
  });

  const content = response.choices[0].message.content;
  const result = JSON.parse(content);

  return result;
}
