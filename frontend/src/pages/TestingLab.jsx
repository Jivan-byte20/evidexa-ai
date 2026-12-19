import { useState } from "react";

import {
  FlaskConical,
  Play,
  LoaderCircle,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowRight,
  GitCompareArrows,
  Trophy,
  Target,
  Timer,
  Database
} from "lucide-react";

import StatCard from "../components/StatCard";
import DecisionBadge from "../components/DecisionBadge";
import { analyzeCase } from "../services/api";

import dataset from "../data/testCases.json";
import benchmark from "../data/benchmarkResults.json";

function buildPayload(testCase, suffix = "") {
  return {
    case_id: `${testCase.case_id}${suffix}`,
    question: dataset.question,
    documents: dataset.baseDocuments.map(doc => ({
      id: doc.id,
      text: testCase.overrides[doc.id] ?? doc.text
    }))
  };
}

function calculateScore(actual, expected, documents) {
  const validDecisions = [
    "eligible",
    "ineligible",
    "insufficient_info"
  ];

  const knownIds = new Set(
    documents.map(doc => doc.id)
  );

  const evidence = actual?.evidence;

  const valid =
    validDecisions.includes(actual?.decision) &&
    Array.isArray(evidence) &&
    evidence.length >= 1 &&
    evidence.length <= 5 &&
    new Set(evidence).size === evidence.length &&
    evidence.every(id => knownIds.has(id));

  if (!valid) {
    return {
      valid: false,
      decisionScore: 0,
      evidenceScore: 0,
      totalScore: 0
    };
  }

  const decisionScore =
    actual.decision === expected.decision ? 40 : 0;

  const acceptedSets =
    expected.acceptedEvidenceSets || [expected.evidence];

  const evidenceScore = Math.max(
    ...acceptedSets.map(set => {
      const expectedIds = new Set(set);

      const matches = evidence.filter(
        id => expectedIds.has(id)
      ).length;

      return (
        (120 * matches) /
        (evidence.length + expectedIds.size)
      );
    })
  );

  return {
    valid: true,
    decisionScore,
    evidenceScore: Number(evidenceScore.toFixed(2)),
    totalScore: Number(
      (decisionScore + evidenceScore).toFixed(2)
    )
  };
}

export default function TestingLab() {
  const [mode, setMode] = useState("recorded");

  const [selectedCase, setSelectedCase] = useState(
    dataset.testCases[0].case_id
  );

  const [liveResults, setLiveResults] = useState([]);
  const [running, setRunning] = useState(false);
  const [currentTest, setCurrentTest] = useState("");
  const [error, setError] = useState("");

  const [comparison, setComparison] = useState(null);
  const [comparing, setComparing] = useState(false);

  const [modifiedCGPA, setModifiedCGPA] = useState("6.8");

  const recorded = mode === "recorded";

  const results = recorded
    ? benchmark.results
    : liveResults;

  const totalTests = results.length;

  const totalScore = results.reduce(
    (sum, item) => sum + item.score,
    0
  );

  const averageScore = totalTests
    ? totalScore / totalTests
    : 0;

  const correctDecisions = results.filter(
    item => item.decisionCorrect
  ).length;

  const decisionAccuracy = totalTests
    ? (correctDecisions / totalTests) * 100
    : 0;

  const perfectTests = results.filter(
    item => item.score === 100
  ).length;

  const averageResponseTime = totalTests
    ? results.reduce(
        (sum, item) => sum + item.responseTime,
        0
      ) / totalTests
    : 0;

  async function executeTest(testCase) {
    const payload = buildPayload(
      testCase,
      `_LIVE_${Date.now()}`
    );

    const start = performance.now();

    try {
      const actual = await analyzeCase(payload);

      const score = calculateScore(
        actual,
        testCase.expected,
        payload.documents
      );

      return {
        case: testCase.case_id,
        name: testCase.name,
        decision: actual.decision,
        evidence: actual.evidence.join(", "),
        score: score.totalScore,
        decisionCorrect:
          score.valid &&
          actual.decision === testCase.expected.decision,
        responseTime: actual.responseTime,
        cache: actual.cache,
        status: !score.valid
          ? "INVALID"
          : score.totalScore === 100
            ? "PASS"
            : "PARTIAL"
      };

    } catch (err) {
      return {
        case: testCase.case_id,
        name: testCase.name,
        decision: "ERROR",
        evidence: "",
        score: 0,
        decisionCorrect: false,
        responseTime: Number(
          ((performance.now() - start) / 1000).toFixed(3)
        ),
        cache: "N/A",
        status: "ERROR",
        error: err.message
      };
    }
  }

  async function runTests(all = false) {
    if (running || comparing) return;

    setRunning(true);
    setError("");
    setMode("live");
    setLiveResults([]);

    const cases = all
      ? dataset.testCases
      : dataset.testCases.filter(
          item => item.case_id === selectedCase
        );

    try {
      for (const testCase of cases) {
        setCurrentTest(testCase.name);

        const result = await executeTest(testCase);

        setLiveResults(previous => [
          ...previous,
          result
        ]);

        if (result.status === "ERROR") {
          setError(
            `Testing stopped after ${testCase.case_id}: ${result.error}`
          );
          break;
        }
      }

    } finally {
      setRunning(false);
      setCurrentTest("");
    }
  }

  async function runCounterfactual() {
    if (running || comparing) return;

    const cgpa = Number(modifiedCGPA);

    if (
      modifiedCGPA.trim() === "" ||
      !Number.isFinite(cgpa) ||
      cgpa < 0 ||
      cgpa > 10
    ) {
      setError("Enter a valid CGPA between 0 and 10.");
      return;
    }

    setComparing(true);
    setComparison(null);
    setError("");

    const baseCase = dataset.testCases[0];

    const original = buildPayload(
      baseCase,
      "_COUNTERFACTUAL_BASE"
    );

    const modified = {
      ...original,
      documents: original.documents.map(doc =>
        doc.id === "D3"
          ? {
              ...doc,
              text: `Official academic record: Asha has CGPA ${cgpa}.`
            }
          : doc
      )
    };

    try {
      const before = await analyzeCase(original);
      const after = await analyzeCase(modified);

      const expectedDecision =
        cgpa >= 7 ? "eligible" : "ineligible";

      setComparison({
        before,
        after,
        cgpa,
        expectedDecision,
        changed: before.decision !== after.decision,
        correct:
          before.decision === "eligible" &&
          after.decision === expectedDecision
      });

    } catch (err) {
      setError(
        err.message || "Counterfactual test failed."
      );

    } finally {
      setComparing(false);
    }
  }

  return (
    <div className="animate-fade-in space-y-6">

      <section className="rounded-2xl border border-blue-500/20 bg-gradient-to-br from-[#142844] to-[#111c2e] p-6">

        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
            <FlaskConical size={28} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white">
              Testing Lab
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Evaluate decision accuracy, evidence selection,
              response reliability and counterfactual behavior.
            </p>
          </div>
        </div>

      </section>

      <section className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <h2 className="font-semibold text-white">
            Benchmark Workspace
          </h2>

          <div className="flex gap-2">

            <button
              type="button"
              disabled={running || comparing}
              onClick={() => setMode("recorded")}
              className={`rounded-lg border px-3 py-2 text-xs ${
                recorded
                  ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
                  : "border-slate-700 text-slate-400"
              }`}
            >
              Recorded Results
            </button>

            <button
              type="button"
              disabled={running || comparing}
              onClick={() => setMode("live")}
              className={`rounded-lg border px-3 py-2 text-xs ${
                !recorded
                  ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
                  : "border-slate-700 text-slate-400"
              }`}
            >
              Live Results
            </button>

          </div>

        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">

          <select
            aria-label="Select test scenario"
            value={selectedCase}
            disabled={running || comparing}
            onChange={event =>
              setSelectedCase(event.target.value)
            }
            className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white"
          >
            {dataset.testCases.map(item => (
              <option
                key={item.case_id}
                value={item.case_id}
              >
                {item.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={running || comparing}
            onClick={() => runTests(false)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-500"
          >
            <Play size={16} />
            Run Selected Test
          </button>

          <button
            type="button"
            disabled={running || comparing}
            onClick={() => runTests(true)}
            className="flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm font-medium text-blue-400"
          >
            <FlaskConical size={16} />
            Run All Tests
          </button>

        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          Live tests use the AI backend and consume API quota.
          Recorded results require no API calls. A full run
          normally uses 21 model requests before retries.
        </p>

        {running && (
          <div
            role="status"
            className="mt-5 flex items-center gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4"
          >
            <LoaderCircle
              size={20}
              className="animate-spin text-blue-400"
            />

            <div>
              <p className="text-sm font-medium text-blue-400">
                Running: {currentTest}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {liveResults.length} tests completed
              </p>
            </div>
          </div>
        )}

      </section>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4"
        >
          <AlertTriangle
            size={19}
            className="shrink-0 text-red-400"
          />

          <p className="text-sm text-red-300">
            {error}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Average Score"
          value={
            totalTests ? `${averageScore.toFixed(2)}%` : "—"
          }
          subtitle={`${totalTests} recorded or executed tests`}
          icon={Trophy}
          color="blue"
          progress={totalTests ? averageScore : undefined}
        />

        <StatCard
          title="Decision Accuracy"
          value={
            totalTests
              ? `${decisionAccuracy.toFixed(2)}%`
              : "—"
          }
          subtitle={`${correctDecisions} correct decisions`}
          icon={Target}
          color="green"
          progress={
            totalTests ? decisionAccuracy : undefined
          }
        />

        <StatCard
          title="Perfect Tests"
          value={`${perfectTests}/${totalTests}`}
          subtitle="Exact 100-point results"
          icon={CheckCircle2}
          color="purple"
        />

        <StatCard
          title="Avg. Response Time"
          value={
            totalTests
              ? `${averageResponseTime.toFixed(3)}s`
              : "—"
          }
          subtitle="Measured request latency"
          icon={Timer}
          color="amber"
        />

      </div>

      <section className="rounded-2xl border border-slate-800 bg-[#111c2e]">

        <div className="flex items-center justify-between gap-3 border-b border-slate-800 p-5">

          <h2 className="font-semibold text-white">
            Test Results
          </h2>

          <span className="flex items-center gap-2 text-xs text-slate-500">
            <Database size={14} />
            {recorded ? "Recorded Snapshot" : "Live Session"}
          </span>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[850px] text-left">

            <thead className="bg-slate-900/40 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-4">Scenario</th>
                <th className="px-5 py-4">Decision</th>
                <th className="px-5 py-4">Evidence</th>
                <th className="px-5 py-4">Score</th>
                <th className="px-5 py-4">Time</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">

              {results.map(item => (
                <tr
                  key={item.case}
                  className="hover:bg-slate-800/30"
                >

                  <td className="px-5 py-4">
                    <p className="text-xs text-slate-300">
                      {item.name}
                    </p>

                    <p className="mt-1 font-mono text-[10px] text-slate-500">
                      {item.case}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    {item.status === "ERROR" ? (
                      <span className="text-xs text-red-400">
                        Request Error
                      </span>
                    ) : (
                      <DecisionBadge
                        decision={item.decision}
                        size="sm"
                      />
                    )}
                  </td>

                  <td className="px-5 py-4 font-mono text-xs text-slate-400">
                    {item.evidence || "—"}
                  </td>

                  <td className="px-5 py-4 text-xs font-semibold text-blue-400">
                    {item.score}/100
                  </td>

                  <td className="px-5 py-4 text-xs text-slate-400">
                    {item.responseTime}s
                  </td>

                  <td className="px-5 py-4">

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        item.status === "PASS"
                          ? "text-emerald-400"
                          : item.status === "PARTIAL"
                            ? "text-amber-400"
                            : "text-red-400"
                      }`}
                    >
                      {item.status === "PASS" ? (
                        <CheckCircle2 size={14} />
                      ) : item.status === "PARTIAL" ? (
                        <AlertTriangle size={14} />
                      ) : (
                        <XCircle size={14} />
                      )}

                      {item.status}
                    </span>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

          {results.length === 0 && (
            <p className="p-10 text-center text-sm text-slate-500">
              No live tests completed yet.
            </p>
          )}

        </div>

      </section>

      <section className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5 sm:p-6">

        <div className="flex items-start gap-3">

          <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
            <GitCompareArrows size={24} />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Counterfactual Testing
            </h2>

            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Change one academic fact while preserving every
              other document and compare the AI decisions.
            </p>
          </div>

        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">

          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">

            <p className="text-xs font-semibold text-slate-400">
              ORIGINAL RECORD — D3
            </p>

            <p className="mt-3 text-sm text-slate-300">
              Official academic record: Asha has CGPA 7.2.
            </p>

            <div className="mt-4">
              <DecisionBadge
                decision="eligible"
                size="sm"
              />

              <p className="mt-2 text-[10px] text-slate-500">
                Expected original decision
              </p>
            </div>

          </div>

          <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">

            <label
              htmlFor="modified-cgpa"
              className="text-xs font-semibold text-violet-400"
            >
              MODIFIED RECORD — D3
            </label>

            <div className="mt-3 flex items-center gap-3">
              <span className="text-sm text-slate-300">
                Asha's CGPA:
              </span>

              <input
                id="modified-cgpa"
                type="number"
                min="0"
                max="10"
                step="0.01"
                disabled={running || comparing}
                value={modifiedCGPA}
                onChange={event => {
                  setModifiedCGPA(event.target.value);
                  setComparison(null);
                }}
                className="w-28 rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2 text-sm text-white"
              />
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Final policy threshold: CGPA 7.0
            </p>

          </div>

        </div>

        <button
          type="button"
          disabled={running || comparing}
          onClick={runCounterfactual}
          className="mt-5 flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-500"
        >
          {comparing ? (
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
          ) : (
            <GitCompareArrows size={18} />
          )}

          {comparing
            ? "Comparing Decisions..."
            : "Run Counterfactual Test"}
        </button>

        {comparison && (
          <div className="animate-slide-up mt-6 space-y-4">

            <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-center">

              <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">

                <p className="mb-3 text-xs text-slate-500">
                  ORIGINAL CGPA: 7.2
                </p>

                <DecisionBadge
                  decision={comparison.before.decision}
                />

                <p className="mt-3 font-mono text-xs text-slate-400">
                  Evidence: {comparison.before.evidence.join(", ")}
                </p>

              </div>

              <ArrowRight
                size={24}
                className="mx-auto text-violet-400"
              />

              <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">

                <p className="mb-3 text-xs text-slate-500">
                  MODIFIED CGPA: {comparison.cgpa}
                </p>

                <DecisionBadge
                  decision={comparison.after.decision}
                />

                <p className="mt-3 font-mono text-xs text-slate-400">
                  Evidence: {comparison.after.evidence.join(", ")}
                </p>

              </div>

            </div>

            <div
              className={`rounded-xl border p-4 ${
                comparison.correct
                  ? "border-emerald-500/20 bg-emerald-500/5"
                  : "border-amber-500/20 bg-amber-500/5"
              }`}
            >

              <p className={`text-sm font-semibold ${
                comparison.correct
                  ? "text-emerald-400"
                  : "text-amber-400"
              }`}>
                {comparison.correct
                  ? "Expected Decision Behavior Confirmed"
                  : "Decision Behavior Requires Review"}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Decision changed:{" "}
                {comparison.changed ? "Yes" : "No"}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Expected modified decision:{" "}
                {comparison.expectedDecision}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                This check evaluates decision behavior only,
                not exact evidence scoring.
              </p>

            </div>

          </div>
        )}

      </section>

      <section className="rounded-xl border border-slate-800 bg-[#111c2e] p-5">

        <h3 className="text-sm font-semibold text-white">
          Evaluation Methodology
        </h3>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">

          <div className="rounded-lg bg-slate-900/50 p-4">
            <p className="text-xl font-bold text-blue-400">
              40 Points
            </p>

            <p className="mt-2 text-xs text-slate-400">
              Correct eligibility decision
            </p>
          </div>

          <div className="rounded-lg bg-slate-900/50 p-4">
            <p className="text-xl font-bold text-emerald-400">
              60 Points
            </p>

            <p className="mt-2 text-xs text-slate-400">
              Evidence matching and selection precision
            </p>
          </div>

        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-500">
          Scores are calculated against the local demonstration
          dataset using the competition scoring formula.
          These are not official competition evaluation results.
        </p>

      </section>

    </div>
  );
}