const { z } = require("zod");

const responseSchema = z.object({
  decision: z.enum([
    "eligible",
    "ineligible",
    "insufficient_info"
  ]),

  evidence: z.array(z.string().min(1))
    .min(1)
    .max(5)
}).strict();

function validateResponse(response, documents) {
  const result = responseSchema.safeParse(response);

  if (!result.success) {
    return {
      valid: false,
      errors: result.error.issues
    };
  }

  const evidence = result.data.evidence;
  const validIds = new Set(documents.map(doc => doc.id));

  // Check duplicate document IDs
  if (new Set(evidence).size !== evidence.length) {
    return {
      valid: false,
      errors: ["Duplicate evidence IDs detected"]
    };
  }

  // Check unknown document IDs
  const unknownIds = evidence.filter(
    id => !validIds.has(id)
  );

  if (unknownIds.length > 0) {
    return {
      valid: false,
      errors: ["Unknown document IDs: " + unknownIds.join(", ")]
    };
  }

  return {
    valid: true,
    data: result.data
  };
}

module.exports = { validateResponse };