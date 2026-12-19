const { validateResponse } = require("../validators/responseValidator");

function calculateScore(actual, expected, documents) {
  const validation = validateResponse(actual, documents);

  if (!validation.valid) {
    return {
      valid: false,
      decisionCorrect: false,
      decisionScore: 0,
      evidenceScore: 0,
      totalScore: 0,
      perfect: false,
      errors: validation.errors
    };
  }

  const decisionCorrect = actual.decision === expected.decision;

  const decisionScore = decisionCorrect ? 40 : 0;

  const submittedEvidence = new Set(actual.evidence);

  const acceptedEvidenceSets = expected.acceptedEvidenceSets || [
    expected.evidence
  ];

  let bestEvidenceScore = 0;
  let bestMatchingEvidence = [];

  for (const evidenceSet of acceptedEvidenceSets) {
    const expectedEvidence = new Set(evidenceSet);

    const matchingEvidence = [...submittedEvidence].filter(
      id => expectedEvidence.has(id)
    );

    const denominator =
      submittedEvidence.size + expectedEvidence.size;

    const score = denominator > 0
      ? (120 * matchingEvidence.length) / denominator
      : 0;

    if (score > bestEvidenceScore) {
      bestEvidenceScore = score;
      bestMatchingEvidence = matchingEvidence;
    }
  }

  const totalScore = decisionScore + bestEvidenceScore;

  return {
    valid: true,
    decisionCorrect,
    decisionScore,
    evidenceScore: Number(bestEvidenceScore.toFixed(2)),
    totalScore: Number(totalScore.toFixed(2)),
    matchingEvidence: bestMatchingEvidence,
    perfect: totalScore === 100
  };
}

module.exports = { calculateScore };