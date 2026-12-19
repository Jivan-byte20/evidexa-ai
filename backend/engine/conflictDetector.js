function detectConflicts(analysis) {
  const conflicts = Array.isArray(analysis.conflicts)
    ? analysis.conflicts
    : [];

  const unresolvedConflicts = conflicts.filter(conflict => {
    if (!conflict || typeof conflict !== "object") {
      return true;
    }

    return conflict.resolved !== true &&
      conflict.status !== "resolved";
  });

  const missingInformation = Array.isArray(
    analysis.missing_information
  )
    ? analysis.missing_information
    : [];

  return {
    ...analysis,
    unresolved_conflicts: unresolvedConflicts,
    has_conflicts: unresolvedConflicts.length > 0,
    has_missing_information: missingInformation.length > 0,
    requires_uncertainty_review:
      unresolvedConflicts.length > 0 ||
      missingInformation.length > 0
  };
}

module.exports = { detectConflicts };