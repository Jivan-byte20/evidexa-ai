require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const MAX_RETRIES = 2;
const BASE_DELAY = 5000;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function isRetryableError(error) {
  const status = Number(error.status || error.code || 0);

  return [429, 500, 502, 503, 504].includes(status);
}

async function generateAIResponse(prompt) {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
        contents: prompt,
        config: {
          temperature: 0,
          responseMimeType: "application/json"
        }
      });

      if (!response.text) {
        throw new Error("Empty response from Gemini AI");
      }

      return JSON.parse(response.text);

    } catch (error) {
      const status = Number(error.status || error.code || 0);

      const message = String(error.message || "");

      const quotaExhausted =
        /per.day|daily quota|daily limit|requestsperday/i.test(message);

      if (
        attempt >= MAX_RETRIES ||
        !isRetryableError(error) ||
        quotaExhausted
      ) {
        throw error;
      }

      const delay = BASE_DELAY * Math.pow(2, attempt);

      console.warn(
        `[EVIDEXA AI] API Error ${status}. Retry ${attempt + 1}/${MAX_RETRIES} in ${delay / 1000} seconds.`
      );

      await sleep(delay);
    }
  }
}

module.exports = { generateAIResponse };