/**
 * Builds a SCORM 1.2 compatible payload from an evaluation result.
 *
 * @param {object} evaluationResult - The evaluation result from the evaluator
 * @param {number} evaluationResult.overallScore - Score 0-100
 * @param {boolean} evaluationResult.pass - Whether the learner passed
 * @param {string} evaluationResult.summary - Evaluation summary
 * @param {string[]} evaluationResult.strengths - List of strengths
 * @param {string[]} evaluationResult.missedOpportunities - List of missed opportunities
 * @param {object[]} evaluationResult.criteriaResults - Per-criterion results
 * @returns {object} SCORM 1.2 data model fields
 */
export function buildScormPayload(evaluationResult) {
  // SCORM 1.2 lesson_status: "passed", "failed", "completed", "incomplete", "browsed", "not attempted"
  const lessonStatus = evaluationResult.pass ? 'passed' : 'failed';

  // SCORM 1.2 score.raw: 0-100 numeric
  const scoreRaw = Math.round(evaluationResult.overallScore);

  // Build suspend_data as a compact JSON string for session resumption.
  // SCORM 1.2 limits suspend_data to 4096 characters, so we keep it compact.
  const suspendDataObj = {
    score: scoreRaw,
    pass: evaluationResult.pass,
    summary: evaluationResult.summary || '',
    strengths: (evaluationResult.strengths || []).slice(0, 5),
    missed: (evaluationResult.missedOpportunities || []).slice(0, 5),
    criteria: (evaluationResult.criteriaResults || []).map((cr) => ({
      name: cr.criterion,
      score: cr.score,
      pass: cr.pass,
    })),
  };

  let suspendData = JSON.stringify(suspendDataObj);

  // Truncate to SCORM 1.2 suspend_data limit if needed
  if (suspendData.length > 4096) {
    suspendDataObj.summary = suspendDataObj.summary.substring(0, 200) + '...';
    suspendDataObj.strengths = suspendDataObj.strengths.slice(0, 3);
    suspendDataObj.missed = suspendDataObj.missed.slice(0, 3);
    suspendData = JSON.stringify(suspendDataObj);

    // If still too long, strip down further
    if (suspendData.length > 4096) {
      suspendData = JSON.stringify({
        score: scoreRaw,
        pass: evaluationResult.pass,
        summary: suspendDataObj.summary,
      });
    }
  }

  return {
    'cmi.core.lesson_status': lessonStatus,
    'cmi.core.score.raw': scoreRaw,
    'cmi.core.score.min': 0,
    'cmi.core.score.max': 100,
    'cmi.suspend_data': suspendData,
  };
}
