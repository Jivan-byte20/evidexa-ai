import {
  Activity,
  Target,
  Trophy,
  Timer,
  ArrowRight,
  ShieldCheck,
  BrainCircuit,
  FileSearch,
  Layers3,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ScanSearch,
  Database,
  Zap,
  BarChart3
} from "lucide-react";

import StatCard from "../components/StatCard";
import DecisionBadge from "../components/DecisionBadge";
import benchmark from "../data/benchmarkResults.json";

const pipeline = [
  {
    title: "Document Analyzer",
    description: "Extract relevant policies, facts and records.",
    icon: FileSearch
  },
  {
    title: "Authority Resolver",
    description: "Identify final policies and official corrections.",
    icon: Layers3
  },
  {
    title: "Conflict Detector",
    description: "Detect conflicting and missing information.",
    icon: ShieldCheck
  },
  {
    title: "Decision Engine",
    description: "Determine eligibility using verified evidence.",
    icon: BrainCircuit
  },
  {
    title: "Evidence Optimizer",
    description: "Select the smallest sufficient evidence set.",
    icon: Target
  }
];

export default function Dashboard({ onNavigate }) {
  const { summary, results } = benchmark;

  const successRate =
    ((summary.totalTests - summary.failedRequests) /
      summary.totalTests) * 100;

  const perfectRate =
    (summary.perfectTests / summary.totalTests) * 100;

  return (
    <div className="animate-fade-in space-y-7">

      <section className="relative overflow-hidden rounded-2xl border border-blue-500/20 bg-gradient-to-br from-[#142844] via-[#111c2e] to-[#0b1220] p-6 sm:p-8">

        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 xl:flex-row xl:items-center">

          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-400">
              <ShieldCheck size={14} />
              CONTEXT WAR EDITION
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Intelligence meets
              <span className="gradient-text"> Evidence.</span>
            </h1>

            <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
              EVIDEXA AI analyzes complex document packets,
              resolves conflicting records, identifies authoritative
              policies and delivers evidence-backed eligibility decisions.
            </p>

            <p className="mt-3 text-xs font-medium tracking-wide text-blue-400">
              Every Record Analyzed. Every Decision Proven.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate?.("analysis")}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-blue-500"
              >
                <ScanSearch size={18} />
                Analyze a Case
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => onNavigate?.("testing")}
                className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/50 px-5 py-3 text-sm font-medium text-slate-300 transition-all hover:border-blue-500/40 hover:text-white"
              >
                <BarChart3 size={18} />
                View Benchmark
              </button>
            </div>
          </div>

          <div className="hidden shrink-0 items-center justify-center xl:flex">
            <div className="flex h-44 w-44 items-center justify-center rounded-full border border-blue-500/10 bg-blue-500/5">
              <div className="flex h-32 w-32 items-center justify-center rounded-full border border-blue-500/20 bg-blue-500/10">
                <div className="blue-glow flex h-24 w-24 items-center justify-center rounded-3xl border border-blue-500/30 bg-[#142844]">
                  <ShieldCheck
                    size={52}
                    className="text-blue-400"
                  />
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Benchmark Overview
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Recorded local automated benchmark results
            </p>
          </div>

          <span className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2 text-xs text-slate-400">
            <Database size={14} />
            Recorded Benchmark
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Benchmark Score"
            value={`${summary.averageScore}%`}
            subtitle={`${summary.totalScore} / ${summary.maximumScore} total marks`}
            icon={Trophy}
            color="blue"
            progress={summary.averageScore}
          />

          <StatCard
            title="Decision Accuracy"
            value={`${summary.decisionAccuracy}%`}
            subtitle={`${summary.correctDecisions} of ${summary.totalTests} correct decisions`}
            icon={Target}
            color="green"
            progress={summary.decisionAccuracy}
          />

          <StatCard
            title="Perfect Tests"
            value={`${summary.perfectTests}/${summary.totalTests}`}
            subtitle={`${perfectRate.toFixed(2)}% exact matches`}
            icon={CheckCircle2}
            color="purple"
            progress={perfectRate}
          />

          <StatCard
            title="Avg. Response Time"
            value={`${summary.averageResponseTime}s`}
            subtitle={`Across ${summary.totalTests} test requests`}
            icon={Timer}
            color="amber"
          />

        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <section className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5">

          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-2.5 text-blue-400">
              <BarChart3 size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-white">
                Test Performance
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Individual case scores out of 100
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {results.map(result => (
              <div key={result.case}>

                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-300">
                    {result.name}
                  </span>

                  <span
                    className={`text-xs font-semibold tabular-nums ${
                      result.score === 100
                        ? "text-emerald-400"
                        : result.score === 0
                          ? "text-red-400"
                          : "text-amber-400"
                    }`}
                  >
                    {result.score}/100
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full ${
                      result.score === 100
                        ? "bg-blue-500"
                        : result.score === 0
                          ? "bg-red-500"
                          : "bg-amber-500"
                    }`}
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(100, result.score)
                      )}%`
                    }}
                  />
                </div>

              </div>
            ))}
          </div>

        </section>

        <section className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5">

          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
              <Activity size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-white">
                Request Reliability
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Recorded benchmark execution
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center py-3">

            <div
              className="flex h-40 w-40 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(#22c55e ${successRate}%, #263449 0)`
              }}
            >
              <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-[#111c2e]">
                <span className="text-3xl font-bold text-emerald-400">
                  {successRate.toFixed(0)}%
                </span>

                <span className="mt-1 text-xs text-slate-500">
                  Success Rate
                </span>
              </div>
            </div>

          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">

            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <CheckCircle2
                size={19}
                className="mb-3 text-emerald-400"
              />

              <p className="text-2xl font-bold text-white">
                {summary.totalTests - summary.failedRequests}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Successful Requests
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <XCircle
                size={19}
                className="mb-3 text-red-400"
              />

              <p className="text-2xl font-bold text-white">
                {summary.failedRequests}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Failed Requests
              </p>
            </div>

          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg border border-blue-500/10 bg-blue-500/5 p-3">
            <Zap
              size={16}
              className="mt-0.5 shrink-0 text-blue-400"
            />

            <p className="text-xs leading-relaxed text-slate-400">
              The engine supports caching and bounded retries
              for temporary API failures.
            </p>
          </div>

        </section>

      </div>

      <section className="rounded-2xl border border-slate-800 bg-[#111c2e]">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-5">

          <div>
            <h2 className="font-semibold text-white">
              Benchmark Results
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Detailed evaluation of all recorded test cases
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate?.("testing")}
            className="flex items-center gap-2 text-xs font-medium text-blue-400 hover:text-blue-300"
          >
            Testing Lab
            <ArrowRight size={14} />
          </button>

        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">

            <thead className="bg-slate-900/40 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-4 font-medium">Case</th>
                <th className="px-5 py-4 font-medium">Scenario</th>
                <th className="px-5 py-4 font-medium">Decision</th>
                <th className="px-5 py-4 font-medium">Evidence</th>
                <th className="px-5 py-4 font-medium">Score</th>
                <th className="px-5 py-4 font-medium">Time</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">
              {results.map(result => (
                <tr
                  key={result.case}
                  className="transition-colors hover:bg-slate-800/30"
                >
                  <td className="px-5 py-4 font-mono text-xs text-blue-400">
                    {result.case}
                  </td>

                  <td className="px-5 py-4 text-xs text-slate-300">
                    {result.name}
                  </td>

                  <td className="px-5 py-4">
                    {result.status === "ERROR" ? (
                      <span className="text-xs text-red-400">
                        Request Error
                      </span>
                    ) : (
                      <DecisionBadge
                        decision={result.decision}
                        size="sm"
                      />
                    )}
                  </td>

                  <td className="px-5 py-4 font-mono text-xs text-slate-400">
                    {result.evidence || "—"}
                  </td>

                  <td className={`px-5 py-4 text-xs font-semibold ${
                    result.score === 100
                      ? "text-emerald-400"
                      : result.score === 0
                        ? "text-red-400"
                        : "text-amber-400"
                  }`}>
                    {result.score}/100
                  </td>

                  <td className="px-5 py-4 text-xs tabular-nums text-slate-400">
                    {result.responseTime}s
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

      </section>

      <section className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5">

        <h2 className="font-semibold text-white">
          AI Decision Pipeline
        </h2>

        <p className="mt-1 text-xs text-slate-500">
          Multi-stage evidence-based reasoning architecture
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">

          {pipeline.map((stage, index) => {
            const Icon = stage.icon;

            return (
              <div
                key={stage.title}
                className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 transition-all hover:border-blue-500/30"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="rounded-lg bg-blue-500/10 p-2.5 text-blue-400">
                    <Icon size={21} />
                  </div>

                  <span className="font-mono text-xs text-slate-600">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-slate-200">
                  {stage.title}
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  {stage.description}
                </p>
              </div>
            );
          })}

        </div>

      </section>

      <div className="flex items-start gap-3 rounded-xl border border-amber-500/10 bg-amber-500/5 p-4">
        <AlertTriangle
          size={18}
          className="mt-0.5 shrink-0 text-amber-400"
        />

        <div>
          <p className="text-xs font-semibold text-amber-400">
            Benchmark Transparency
          </p>

          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            These metrics are recorded from a local automated
            benchmark using a curated demonstration dataset.
            They are not official competition evaluation scores
            or guarantees of performance on unseen cases.
          </p>

          <p className="mt-2 text-[10px] text-slate-500">
            Recorded: {new Date(benchmark.timestamp).toLocaleString()}
          </p>
        </div>
      </div>

    </div>
  );
}