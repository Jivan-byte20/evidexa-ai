function resolveAuthority(analysis) {
  const supersededIds = new Set(
    (analysis.superseded_documents || [])
      .map(doc => typeof doc === "string" ? doc : doc.document_id)
      .filter(Boolean)
  );

  const isCurrent = item => {
    const ids = item.document_ids ||
      (item.document_id ? [item.document_id] : []);

    return !ids.some(id => supersededIds.has(id));
  };

  return {
    ...analysis,

    applicable_policies:
      (analysis.applicable_policies || []).filter(isCurrent),

    requirements:
      (analysis.requirements || []).filter(isCurrent),

    verified_facts:
      (analysis.verified_facts || []).filter(isCurrent),

    official_corrections:
      analysis.official_corrections || [],

    conflicts:
      (analysis.conflicts || []).filter(isCurrent),

    excluded_document_ids:
      [...supersededIds]
  };
}

module.exports = { resolveAuthority };