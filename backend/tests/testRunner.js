const fs = require("fs");
const path = require("path");
const { performance } = require("perf_hooks");
const { calculateScore } = require("./scoringEngine");

const datasetPath = path.join(
  __dirname,
  "../../datasets/testCases.json"
);

const dataset = JSON.parse(
  fs.readFileSync(datasetPath, "utf8")
);

const API_URL =
  process.env.TEST_API_URL ||
  "http://localhost:5000/api/context-war";

async function runTests() {
  const results = [];
  const runId = Date.now();

  console.log("\nEVIDEXA AI - AUTOMATED BENCHMARK\n");

  for (const testCase of dataset.testCases) {
    const documents = dataset.baseDocuments.map(doc => ({
      ...doc,
      text: testCase.overrides[doc.id] ?? doc.text
    }));

    const payload = {
      case_id: `${testCase.case_id}_${runId}`,
      question: dataset.question,
      documents
    };

    const start = performance.now();

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(120000)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const actual = await response.json();

      const responseTime =
        (performance.now() - start) / 1000;

      const score = calculateScore(
        actual,
        testCase.expected,
        documents
      );

      results.push({
        case: testCase.case_id,
        name: testCase.name,
        decision: actual.decision,
        evidence: actual.evidence.join(", "),
        score: score.totalScore,
        decisionCorrect: score.decisionCorrect,
        perfect: score.perfect,
        responseTime: Number(responseTime.toFixed(3)),
        cache: response.headers.get("x-cache") || "N/A",
        status: score.perfect
          ? "PASS"
          : score.valid
            ? "PARTIAL"
            : "INVALID"
      });

      console.log(
        `${testCase.case_id} | ${testCase.name} | ${score.totalScore}/100`
      );

    } catch (error) {
      results.push({
        case: testCase.case_id,
        name: testCase.name,
        decision: "ERROR",
        evidence: "",
        score: 0,
        decisionCorrect: false,
        perfect: false,
        responseTime: Number(
          ((performance.now() - start) / 1000).toFixed(3)
        ),
        cache: "N/A",
        status: "ERROR",
        error: error.message
      });

      console.log(
        `${testCase.case_id} | ERROR | ${error.message}`
      );
    }
  }

  const totalTests = results.length;

  const totalScore = results.reduce(
    (sum, result) => sum + result.score,
    0
  );

  const perfectTests = results.filter(
    result => result.perfect
  ).length;

  const correctDecisions = results.filter(
    result => result.decisionCorrect
  ).length;

  const failedRequests = results.filter(
    result => result.status === "ERROR"
  ).length;

  const averageTime = results.reduce(
    (sum, result) => sum + result.responseTime,
    0
  ) / totalTests;

  const summary = {
    totalTests,
    perfectTests,
    correctDecisions,
    failedRequests,
    totalScore: Number(totalScore.toFixed(2)),
    maximumScore: totalTests * 100,
    averageScore: Number(
      (totalScore / totalTests).toFixed(2)
    ),
    decisionAccuracy: Number(
      ((correctDecisions / totalTests) * 100).toFixed(2)
    ),
    averageResponseTime: Number(averageTime.toFixed(3))
  };

  console.log("\nDETAILED TEST RESULTS\n");

  console.table(results);

  console.log("\nPERFORMANCE SUMMARY\n");

  console.table(summary);

  const report = {
    project: "EVIDEXA AI",
    timestamp: new Date().toISOString(),
    dataset: dataset.name,
    summary,
    results
  };

  const reportPath = path.join(
    __dirname,
    "../../datasets/benchmarkResults.json"
  );

  fs.writeFileSync(
    reportPath,
    JSON.stringify(report, null, 2)
  );

  console.log("\nBenchmark report saved successfully.");
}

runTests().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});