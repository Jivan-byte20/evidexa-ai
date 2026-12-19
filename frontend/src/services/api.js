const API_BASE_URL = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/+$/, "");

async function request(endpoint, options = {}) {
  try {
    const response = await fetch(
      `${API_BASE_URL}${endpoint}`,
      {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        },
        signal: options.signal || AbortSignal.timeout(120000)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || `Request failed: ${response.status}`
      );
    }

    return {
      data,
      status: response.status,
      cache: response.headers.get("X-Cache") || "N/A"
    };

  } catch (error) {
    if (
      error.name === "TimeoutError" ||
      error.name === "AbortError"
    ) {
      throw new Error(
        "Request timed out. Please try again.",
        { cause: error }
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to the EVIDEXA AI server.",
        { cause: error }
      );
    }

    throw error;
  }
}

export async function checkHealth() {
  const result = await request("/api/health");
  return result.data;
}

export async function analyzeCase(payload) {
  const startTime = performance.now();

  const result = await request("/api/context-war", {
    method: "POST",
    body: JSON.stringify(payload)
  });

  const responseTime = (
    performance.now() - startTime
  ) / 1000;

  return {
    decision: result.data.decision,
    evidence: result.data.evidence,
    status: result.status,
    cache: result.cache,
    responseTime: Number(responseTime.toFixed(3))
  };
}

export default {
  checkHealth,
  analyzeCase
};