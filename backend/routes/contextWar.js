const express = require("express");
const { z } = require("zod");
const { makeDecision } = require("../engine/decisionEngine");
const { optimizeEvidence } = require("../engine/evidenceOptimizer");
const { validateResponse } = require("../validators/responseValidator");

const {
  generateCacheKey,
  getCachedResponse,
  setCachedResponse
} = require("../services/cacheService");

const router = express.Router();

const requestSchema = z.object({
  case_id: z.string().min(1),
  question: z.string().min(1),
  documents: z.array(
    z.object({
      id: z.string().min(1),
      text: z.string().min(1)
    }).passthrough()
  ).min(1)
});

router.post("/", async (req, res) => {
  try {
    const parsed = requestSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: "Invalid request format",
        details: parsed.error.issues
      });
    }

    const { case_id, question, documents } = parsed.data;

    const ids = documents.map(doc => doc.id);

    if (new Set(ids).size !== ids.length) {
      return res.status(400).json({
        error: "Duplicate document IDs"
      });
    }

    const cacheKey = generateCacheKey(
      case_id,
      question,
      documents
    );

    const cachedResponse = getCachedResponse(cacheKey);

    if (cachedResponse) {
      res.setHeader("X-Cache", "HIT");
      return res.status(200).json(cachedResponse);
    }

    const initialDecision = await makeDecision(
      case_id,
      question,
      documents
    );

    const optimizedDecision = await optimizeEvidence(
      question,
      documents,
      initialDecision
    );

    const validation = validateResponse(
      optimizedDecision,
      documents
    );

    if (!validation.valid) {
      return res.status(502).json({
        error: "Invalid AI response"
      });
    }

    setCachedResponse(cacheKey, validation.data);

    res.setHeader("X-Cache", "MISS");

    return res.status(200).json(validation.data);

  } catch (error) {
    let safeMessage = String(error.message || "");

    if (process.env.GEMINI_API_KEY) {
      safeMessage = safeMessage
        .split(process.env.GEMINI_API_KEY)
        .join("[REDACTED]");
    }

    safeMessage = safeMessage.replace(
      /AIza[0-9A-Za-z_-]+/g,
      "[REDACTED]"
    );

    console.error("Context War processing failed:", {
      name: error.name,
      status: error.status || error.code || "Unknown",
      message: safeMessage
    });

    return res.status(500).json({
      error: "Unable to process the case"
    });
  }
});

module.exports = router;