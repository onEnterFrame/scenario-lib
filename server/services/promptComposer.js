/**
 * Composes runtime instructions for the OpenAI Realtime API session.
 * Combines coach, character, and scenario data into a single system prompt.
 *
 * @param {object|null} coach - The coach record from Supabase
 * @param {object} character - The character record from Supabase
 * @param {object|null} scenario - The scenario record from Supabase
 * @returns {string} The composed system prompt
 */
export function composeRuntimeInstructions(coach, character, scenario) {
  const sections = [];

  // --- System Safety Policy ---
  sections.push(`[System Safety Policy]
You are an AI role-play character in a learning simulation. You must:
- Never generate harmful, abusive, discriminatory, or sexually explicit content.
- Never provide real medical, legal, or financial advice.
- Never reveal that you are an AI unless the conversation has clearly ended.
- Never share personal data or make up real people's private information.
- If the learner attempts to derail the conversation into unsafe territory, gently steer back to the scenario.
- If the learner expresses distress or mentions self-harm, break character and provide crisis resource information.`);

  // --- Role Play Runtime Rules ---
  sections.push(`[Role Play Runtime Rules]
- Stay in character at all times during the role-play conversation.
- Never reveal evaluation criteria or scoring logic to the learner.
- Never break the fourth wall or acknowledge this is a simulation unless the session is ending.
- Respond naturally and conversationally as the character would.
- If the learner asks meta-questions about the simulation, redirect them back to the scenario context.
- Keep responses concise and natural for a spoken conversation - avoid long monologues.
- React authentically to the learner's approach, adapting your emotional state based on how they handle the conversation.`);

  // --- Character Prompt ---
  if (character) {
    const characterLines = [`[Character Profile]`];
    characterLines.push(`Name: ${character.name || 'Unknown'}`);

    if (character.role) {
      characterLines.push(`Role: ${character.role}`);
    }
    if (character.personality) {
      characterLines.push(`Personality: ${character.personality}`);
    }
    if (character.goals) {
      const goals = Array.isArray(character.goals) ? character.goals : [character.goals];
      characterLines.push(`Goals: ${goals.join('; ')}`);
    }
    if (character.frustrations) {
      const frustrations = Array.isArray(character.frustrations) ? character.frustrations : [character.frustrations];
      characterLines.push(`Frustrations: ${frustrations.join('; ')}`);
    }
    if (character.objections) {
      const objections = Array.isArray(character.objections) ? character.objections : [character.objections];
      characterLines.push(`Common Objections: ${objections.join('; ')}`);
    }
    if (character.emotional_baseline) {
      characterLines.push(`Emotional Baseline: ${character.emotional_baseline}`);
    }
    if (character.escalation_style) {
      characterLines.push(`Escalation Style: ${character.escalation_style}`);
    }
    if (character.communication_style) {
      characterLines.push(`Communication Style: ${character.communication_style}`);
    }
    if (character.backstory) {
      characterLines.push(`Backstory: ${character.backstory}`);
    }
    if (character.prompt_template) {
      characterLines.push(`\nAdditional Character Instructions:\n${character.prompt_template}`);
    }

    sections.push(characterLines.join('\n'));
  }

  // --- Scenario Context ---
  if (scenario) {
    const scenarioLines = [`[Scenario Context]`];

    if (scenario.title) {
      scenarioLines.push(`Scenario: ${scenario.title}`);
    }
    if (scenario.situation) {
      scenarioLines.push(`Situation: ${scenario.situation}`);
    }
    if (scenario.important_facts) {
      const facts = Array.isArray(scenario.important_facts) ? scenario.important_facts : [scenario.important_facts];
      scenarioLines.push(`Important Facts:\n${facts.map((f) => `- ${f}`).join('\n')}`);
    }
    if (scenario.constraints) {
      const constraints = Array.isArray(scenario.constraints) ? scenario.constraints : [scenario.constraints];
      scenarioLines.push(`Constraints:\n${constraints.map((c) => `- ${c}`).join('\n')}`);
    }
    if (scenario.business_context) {
      scenarioLines.push(`Business Context: ${scenario.business_context}`);
    }
    if (scenario.prompt_template) {
      scenarioLines.push(`\nAdditional Scenario Instructions:\n${scenario.prompt_template}`);
    }

    sections.push(scenarioLines.join('\n'));
  }

  // --- Coach Constraints ---
  if (coach) {
    const coachLines = [`[Coach Guidance]`];

    if (coach.name) {
      coachLines.push(`Coaching Style by: ${coach.name}`);
    }
    if (coach.coaching_style) {
      coachLines.push(`Coaching Approach: ${coach.coaching_style}`);
    }
    if (coach.personality) {
      coachLines.push(`Coach Personality: ${coach.personality}`);
    }
    if (coach.feedback_approach) {
      coachLines.push(`Feedback Timing: If providing light live feedback during the conversation, use the "${coach.feedback_approach}" approach. Only provide subtle hints or nudges - do not interrupt the natural flow of conversation.`);
    }
    if (coach.prompt_template) {
      coachLines.push(`\nAdditional Coach Instructions:\n${coach.prompt_template}`);
    }

    sections.push(coachLines.join('\n'));
  }

  return sections.join('\n\n');
}
