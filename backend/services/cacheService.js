const crypto = require("crypto");

const cache = new Map();

const MAX_CACHE_SIZE = 200;
const CACHE_TTL = 30 * 60 * 1000;

function generateCacheKey(caseId, question, documents) {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify({ caseId, question, documents }))
    .digest("hex");
}

function getCachedResponse(key) {
  const entry = cache.get(key);

  if (!entry) {
    return null;
  }

  if (Date.now() - entry.timestamp > CACHE_TTL) {
    cache.delete(key);
    return null;
  }

  return entry.response;
}

function setCachedResponse(key, response) {
  if (cache.size >= MAX_CACHE_SIZE && !cache.has(key)) {
    const oldestKey = cache.keys().next().value;
    cache.delete(oldestKey);
  }

  cache.set(key, {
    response,
    timestamp: Date.now()
  });
}

module.exports = {
  generateCacheKey,
  getCachedResponse,
  setCachedResponse
};