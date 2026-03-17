import openai from '../lib/openai.js';

/**
 * Reviews the quality of a freeform evaluation prompt.
 * Uses gpt-4o-mini for fast, cost-effective analysis.
 *
 * @param {object} params
 * @param {string} params.freeformPrompt - The evaluation prompt to review
 * @param {string} [params.sourceMaterialText] - Optional source material for context
 * @returns {Promise<object>} Quality assessment result
 */
export async function reviewPrompt({ freeformPrompt, sourceMaterialText }) {
  const systemMessage = `You are an expert in instructional design and assessment quality. Your job is to analyze an evaluation prompt that will be used to score learners in a voice-based role-play simulation.

You MUST respond with valid JSON matching this exact schema:
{
  "qualityScore": <number 0-100 - overall quality rating>,
  "isUsable": <boolean - true if the prompt is good enough to use as-is>,
  "issues": [
    "<string - specific issue found with the prompt>"
  ],
  "suggestedRewrite": "<string - improved version of the prompt, or null if no rewrite needed>",
  "suggestedCriteria": [
    "<string - specific measurable evaluation criterion extracted or derived from the prompt>"
  ]
}

Evaluate the prompt on these dimensions:
1. Clarity: Is it clear what should be evaluated?
2. Specificity: Does it define measurable criteria rather than vague qualities?
3. Completeness: Does it cover the key aspects of the scenario?
4. Objectivity: Can different evaluators apply it consistently?
5. Actionability: Will the feedback be useful to the learner?

Common issues to flag:
- Vague language like "be good" or "do well"
- Missing scoring thresholds or pass/fail criteria
- Criteria that cannot be observed in a conversation
- Contradictory or overlapping criteria
- Bias toward specific communication styles unrelated to competency
- Missing reference to key scenario elements`;

  let userMessage = `Please review this evaluation prompt for quality:\n\n---\n${freeformPrompt}\n---`;

  if (sourceMaterialText) {
    userMessage += `\n\nThe prompt will be used in the context of the following source material:\n---\n${sourceMaterialText}\n---`;
  }

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    temperature: 0.3,
    messages: [
      { role: 'system', content: systemMessage },
      { role: 'user', content: userMessage },
    ],
  });

  const content = response.choices[0].message.content;
  const result = JSON.parse(content);

  return result;
}
