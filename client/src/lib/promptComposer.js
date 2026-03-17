/**
 * Client-side prompt composer for preview purposes.
 * Mirrors the backend promptComposer logic.
 */

export function composeSystemPrompt(coach, character, scenario) {
  const sections = []

  // Coach instruction section
  sections.push(`## Coaching Framework

You are facilitating a role-play learning conversation. Your coaching approach:

**Style:** ${coach.coachingStyle || coach.coaching_style || 'Not specified'}
**Tone:** ${coach.tone || 'Not specified'}
**Strictness:** ${coach.strictness || 'medium'}
**Focus Areas:** ${formatArray(coach.focusAreas || coach.focus_areas)}
**Feedback Timing:** ${coach.feedbackTiming || coach.feedback_timing || 'post_session'}

${coach.promptTemplate || coach.prompt_template || ''}`)

  // Character section
  sections.push(`## Character Profile

You are playing the role of **${character.name}**, a **${character.role}**.

**Personality:** ${character.personality}
**Communication Style:** ${character.communicationStyle || character.communication_style || 'Not specified'}
**Emotional Baseline:** ${character.emotionalBaseline || character.emotional_baseline || 'neutral'}
**Escalation Style:** ${character.escalationStyle || character.escalation_style || 'gradual'}

**Goals:** ${formatArray(character.goals)}
**Frustrations:** ${formatArray(character.frustrations)}
**Objections:** ${formatArray(character.objections)}

${character.backstory ? `**Backstory:** ${character.backstory}` : ''}

${character.promptTemplate || character.prompt_template || ''}`)

  // Scenario section
  sections.push(`## Scenario

**Title:** ${scenario.title}
**Category:** ${scenario.category}
**Difficulty:** ${scenario.difficulty}

**Learner's Role:** ${scenario.learnerRole || scenario.learner_role}
**Situation:** ${scenario.situation}
**Objective:** ${scenario.objective}

${scenario.businessContext || scenario.business_context ? `**Business Context:** ${scenario.businessContext || scenario.business_context}` : ''}

**Constraints:** ${formatArray(scenario.constraints)}
**Important Facts:** ${formatArray(scenario.importantFacts || scenario.important_facts)}
**Possible Tensions:** ${formatArray(scenario.possibleTensions || scenario.possible_tensions)}

${scenario.promptTemplate || scenario.prompt_template || ''}`)

  // Voice behavior hints
  const voiceHints = character.voiceStyleHints || character.voice_style_hints
  if (voiceHints && voiceHints.length > 0) {
    sections.push(`## Voice & Delivery

Speak with these qualities: ${voiceHints.join(', ')}`)
  }

  // Conversation length
  const length = scenario.expectedConversationLengthMinutes || scenario.expected_conversation_length_minutes
  if (length) {
    sections.push(`## Conversation Pacing

This conversation should naturally last approximately ${length} minutes. Pace your responses and the scenario progression accordingly.`)
  }

  return sections.join('\n\n---\n\n')
}

function formatArray(arr) {
  if (!arr || arr.length === 0) return 'None specified'
  return arr.join(', ')
}
