import openai from '../lib/openai.js';

/**
 * Evaluates a completed role-play session transcript against scenario criteria.
 *
 * @param {object} params
 * @param {string} params.transcript - The full conversation transcript
 * @param {object} params.scenario - The scenario record
 * @param {object|null} params.evaluationGuidance - The evaluation guidance record
 * @param {string} params.sourceMaterialText - Optional source material for reference
 * @returns {Promise<object>} Structured evaluation result
 */
export async function evaluateSession({ transcript, scenario, evaluationGuidance, sourceMaterialText }) {
  const systemPrompt = buildEvaluatorSystemPrompt(scenario, evaluationGuidance, sourceMaterialText);

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    response_format: { type: 'json_object' },
    temperature: 0.3,
    messages: [
      {
        role: 'system',
        content: systemPrompt,
      },
      {
        role: 'user',
        content: `Please evaluate the following role-play conversation transcript:\n\n${transcript}`,
      },
    ],
  });

  const content = response.choices[0].message.content;
  const evaluationResult = JSON.parse(content);

  return evaluationResult;
}

/**
 * Builds the evaluator system prompt from scenario and evaluation guidance data.
 */
function buildEvaluatorSystemPrompt(scenario, evaluationGuidance, sourceMaterialText) {
  const sections = [];

  sections.push(`You are an expert evaluator for role-play learning simulations. Your job is to analyze a conversation transcript and provide structured, actionable feedback.

You MUST respond with valid JSON matching this exact schema:
{
  "overallScore": <number 0-100>,
  "pass": <boolean>,
  "summary": "<string - 2-3 sentence overall assessment>",
  "strengths": ["<string - specific things the learner did well>"],
  "missedOpportunities": ["<string - specific things the learner could have done better>"],
  "criteriaResults": [
    {
      "criterion": "<string - name of the evaluation criterion>",
      "score": <number 0-100>,
      "pass": <boolean>,
      "feedback": "<string - specific feedback for this criterion>"
    }
  ]
}`);

  if (scenario) {
    const scenarioContext = [];
    scenarioContext.push(`\n[Scenario Context for Evaluation]`);
    if (scenario.title) scenarioContext.push(`Scenario: ${scenario.title}`);
    if (scenario.situation) scenarioContext.push(`Situation: ${scenario.situation}`);
    if (scenario.success_criteria) {
      const criteria = Array.isArray(scenario.success_criteria) ? scenario.success_criteria : [scenario.success_criteria];
      scenarioContext.push(`Success Criteria:\n${criteria.map((c) => `- ${c}`).join('\n')}`);
    }
    if (scenario.business_context) scenarioContext.push(`Business Context: ${scenario.business_context}`);
    sections.push(scenarioContext.join('\n'));
  }

  if (evaluationGuidance) {
    const guidanceContext = [];
    guidanceContext.push(`\n[Evaluation Guidance]`);
    if (evaluationGuidance.description) guidanceContext.push(`Description: ${evaluationGuidance.description}`);

    if (evaluationGuidance.criteria) {
      const criteria = Array.isArray(evaluationGuidance.criteria) ? evaluationGuidance.criteria : [evaluationGuidance.criteria];
      guidanceContext.push(`Evaluation Criteria:\n${criteria.map((c) => {
        if (typeof c === 'object') {
          return `- ${c.name || c.criterion}: ${c.description || ''}${c.weight ? ` (weight: ${c.weight})` : ''}`;
        }
        return `- ${c}`;
      }).join('\n')}`);
    }

    if (evaluationGuidance.scoring_rubric) {
      guidanceContext.push(`Scoring Rubric: ${typeof evaluationGuidance.scoring_rubric === 'object' ? JSON.stringify(evaluationGuidance.scoring_rubric) : evaluationGuidance.scoring_rubric}`);
    }

    if (evaluationGuidance.pass_threshold) {
      guidanceContext.push(`Pass Threshold: ${evaluationGuidance.pass_threshold}%`);
    } else {
      guidanceContext.push(`Pass Threshold: 70% (default)`);
    }

    if (evaluationGuidance.freeform_prompt) {
      guidanceContext.push(`\nAdditional Evaluation Instructions:\n${evaluationGuidance.freeform_prompt}`);
    }

    sections.push(guidanceContext.join('\n'));
  } else {
    sections.push(`\n[Default Evaluation Criteria]
Since no specific evaluation guidance was provided, evaluate on these general criteria:
- Communication Clarity: Did the learner communicate clearly and professionally?
- Active Listening: Did the learner demonstrate active listening and respond to the character's concerns?
- Problem Solving: Did the learner attempt to resolve the situation effectively?
- Professionalism: Did the learner maintain a professional demeanor throughout?
- Outcome Achievement: Did the conversation move toward a positive resolution?

Pass Threshold: 70%`);
  }

  if (sourceMaterialText) {
    sections.push(`\n[Reference Source Material]
Use the following source material as a reference for evaluating factual accuracy and completeness of the learner's responses:
${sourceMaterialText}`);
  }

  sections.push(`\nIMPORTANT:
- Be specific in your feedback - reference actual moments from the transcript.
- Score fairly - a perfect score should be rare and only for truly exceptional performance.
- Include at least 2 strengths and 2 missed opportunities when possible.
- Each criterion should have its own score and specific feedback.
- The "pass" field should be true if overallScore meets or exceeds the pass threshold.`);

  return sections.join('\n');
}
