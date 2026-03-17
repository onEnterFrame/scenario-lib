/**
 * Builds an xAPI statement from evaluation results, session, and role play data.
 *
 * @param {object} evaluationResult - The evaluation result from the evaluator
 * @param {object} session - The session record
 * @param {object} rolePlay - The role play record
 * @returns {object} xAPI statement shape
 */
export function buildXapiStatement(evaluationResult, session, rolePlay) {
  const verb = evaluationResult.pass
    ? {
        id: 'http://adlnet.gov/expapi/verbs/passed',
        display: { 'en-US': 'passed' },
      }
    : {
        id: 'http://adlnet.gov/expapi/verbs/failed',
        display: { 'en-US': 'failed' },
      };

  const statement = {
    actor: {
      objectType: 'Agent',
      account: {
        name: session.learner_id,
        homePage: 'https://scenario-lib.app',
      },
    },
    verb,
    object: {
      objectType: 'Activity',
      id: `https://scenario-lib.app/role-plays/${rolePlay.id}`,
      definition: {
        type: 'http://adlnet.gov/expapi/activities/simulation',
        name: { 'en-US': rolePlay.title || 'Role Play Session' },
        description: { 'en-US': rolePlay.description || '' },
      },
    },
    result: {
      score: {
        scaled: evaluationResult.overallScore / 100,
        raw: evaluationResult.overallScore,
        min: 0,
        max: 100,
      },
      success: evaluationResult.pass,
      completion: true,
      response: evaluationResult.summary || '',
      extensions: {
        'https://scenario-lib.app/xapi/extensions/strengths': evaluationResult.strengths || [],
        'https://scenario-lib.app/xapi/extensions/missed-opportunities': evaluationResult.missedOpportunities || [],
        'https://scenario-lib.app/xapi/extensions/criteria-results': (evaluationResult.criteriaResults || []).map((cr) => ({
          criterion: cr.criterion,
          score: cr.score,
          pass: cr.pass,
          feedback: cr.feedback,
        })),
      },
    },
    context: {
      registration: session.id,
      extensions: {
        'https://scenario-lib.app/xapi/extensions/role-play-id': rolePlay.id,
        'https://scenario-lib.app/xapi/extensions/session-id': session.id,
        'https://scenario-lib.app/xapi/extensions/role-play-version': rolePlay.published_version || 0,
      },
    },
    timestamp: session.completed_at || new Date().toISOString(),
  };

  return statement;
}
