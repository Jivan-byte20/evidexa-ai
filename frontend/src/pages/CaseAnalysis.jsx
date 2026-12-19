import { useState } from "react";

import {
  ScanSearch,
  FileText,
  BrainCircuit,
  LoaderCircle,
  RotateCcw,
  AlertTriangle,
  Clock3,
  Database,
  CheckCircle2,
  Search,
  Copy,
  ShieldCheck,
  ArrowRight
} from "lucide-react";

import DecisionBadge from "../components/DecisionBadge";
import { analyzeCase } from "../services/api";
import dataset from "../data/testCases.json";

function buildCase(caseId) {
  const testCase = dataset.testCases.find(
    item => item.case_id === caseId
  ) || dataset.testCases[0];

  return {
    case_id: testCase.case_id,
    question: dataset.question,
    documents: dataset.baseDocuments.map(doc => ({
      ...doc,
      text: testCase.overrides[doc.id] ?? doc.text
    }))
  };
}

export default function CaseAnalysis({
  onAnalysisComplete,
  onNavigate
}) {
  const [selectedCase, setSelectedCase] = useState(
    dataset.testCases[0].case_id
  );

  const [payload, setPayload] = useState(
    () => buildCase(dataset.testCases[0].case_id)
  );

  const [result, setResult] = useState(null);
  const [analyzedDocuments, setAnalyzedDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(false);

  const currentCase = dataset.testCases.find(
    item => item.case_id === selectedCase
  );

  const filteredDocuments = payload.documents.filter(doc =>
    `${doc.id} ${doc.text}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function clearResult() {
    setResult(null);
    setAnalyzedDocuments([]);
    setError("");
    setCopied(false);
  }

  function loadCase(caseId) {
    setSelectedCase(caseId);
    setPayload(buildCase(caseId));
    setSearch("");
    clearResult();
  }

  function updateDocument(id, text) {
    setPayload(previous => ({
      ...previous,
      documents: previous.documents.map(doc =>
        doc.id === id ? { ...doc, text } : doc
      )
    }));

    clearResult();
  }

  function updateQuestion(question) {
    setPayload(previous => ({
      ...previous,
      question
    }));

    clearResult();
  }

  async function handleAnalyze() {
    if (loading) return;

    if (!payload.question.trim()) {
      setError("Please enter a valid case question.");
      return;
    }

    if (payload.documents.some(doc => !doc.text.trim())) {
      setError("All documents must contain text.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);

    const requestPayload = {
      case_id: payload.case_id,
      question: payload.question,
      documents: payload.documents.map(doc => ({
        id: doc.id,
        text: doc.text
      }))
    };

    try {
      const response = await analyzeCase(requestPayload);

      setResult(response);
      setAnalyzedDocuments(requestPayload.documents);

      onAnalysisComplete?.({
        payload: requestPayload,
        result: response
      });

    } catch (err) {
      setError(
        err.message || "Unable to analyze the case."
      );

    } finally {
      setLoading(false);
    }
  }

  async function copyResult() {
    if (!result) return;

    try {
      await navigator.clipboard.writeText(
        JSON.stringify(
          {
            decision: result.decision,
            evidence: result.evidence
          },
          null,
          2
        )
      );

      setCopied(true);

    } catch {
      setError("Unable to copy the response.");
    }
  }

  return (
    <div className="animate-fade-in space-y-6">

      <section className="rounded-2xl border border-blue-500/20 bg-gradient-to-br from-[#142844] to-[#111c2e] p-6">

        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
            <ScanSearch size={28} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white">
              Live Case Analysis
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Analyze document packets, resolve conflicting records
              and generate evidence-backed eligibility decisions.
            </p>
          </div>
        </div>

      </section>

      <section className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5">

        <h2 className="mb-5 font-semibold text-white">
          Case Configuration
        </h2>

        <div className="grid gap-4 md:grid-cols-2">

          <div>
            <label
              htmlFor="demo-case"
              className="mb-2 block text-xs font-medium text-slate-400"
            >
              Select Demo Scenario
            </label>

            <select
              id="demo-case"
              value={selectedCase}
              disabled={loading}
              onChange={event => loadCase(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm text-white"
            >
              {dataset.testCases.map(item => (
                <option
                  key={item.case_id}
                  value={item.case_id}
                >
                  {item.case_id} — {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-400">
              Scenario Difficulty
            </label>

            <div className="rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm capitalize text-blue-400">
              {currentCase?.difficulty || "Custom"}
            </div>
          </div>

        </div>

        <div className="mt-5">
          <label
            htmlFor="case-question"
            className="mb-2 block text-xs font-medium text-slate-400"
          >
            Case Question
          </label>

          <textarea
            id="case-question"
            value={payload.question}
            disabled={loading}
            onChange={event => updateQuestion(event.target.value)}
            rows={2}
            className="w-full resize-y rounded-xl border border-slate-700 bg-[#0b1220] px-4 py-3 text-sm leading-relaxed text-white"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
          >
            {loading ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <BrainCircuit size={18} />
            )}

            {loading ? "Analyzing Case..." : "Run AI Analysis"}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => loadCase(selectedCase)}
            className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm text-slate-400 transition-colors hover:text-white"
          >
            <RotateCcw size={16} />
            Reset Case
          </button>

          <span className="text-xs text-slate-500">
            {payload.documents.length} documents in packet
          </span>

        </div>

      </section>

      {loading && (
        <section
          role="status"
          className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6"
        >
          <div className="flex items-center gap-4">

            <div className="rounded-xl bg-blue-500/10 p-3">
              <LoaderCircle
                size={26}
                className="animate-spin text-blue-400"
              />
            </div>

            <div>
              <h3 className="font-semibold text-blue-400">
                AI Analysis in Progress
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                Waiting for the decision engine to return a
                validated decision and supporting evidence.
              </p>
            </div>

          </div>

          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full w-full animate-pulse rounded-full bg-blue-500/60" />
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Processing time may increase during API retries.
          </p>

        </section>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4"
        >
          <AlertTriangle
            size={20}
            className="shrink-0 text-red-400"
          />

          <div>
            <p className="text-sm font-semibold text-red-400">
              Request Error
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              {error}
            </p>
          </div>
        </div>
      )}

      {result && (
        <section className="animate-slide-up rounded-2xl border border-blue-500/20 bg-[#111c2e] p-5 sm:p-6">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">

              <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
                <ShieldCheck size={24} />
              </div>

              <div>
                <h2 className="font-semibold text-white">
                  AI Decision Result
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Response received from EVIDEXA AI
                </p>
              </div>

            </div>

            <DecisionBadge
              decision={result.decision}
              size="lg"
            />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">

            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <FileText
                size={18}
                className="mb-3 text-blue-400"
              />

              <p className="text-2xl font-bold text-white">
                {analyzedDocuments.length}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Documents Submitted
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <CheckCircle2
                size={18}
                className="mb-3 text-emerald-400"
              />

              <p className="text-2xl font-bold text-white">
                {result.evidence.length}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Evidence Selected
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4">
              <Clock3
                size={18}
                className="mb-3 text-amber-400"
              />

              <p className="text-2xl font-bold text-white">
                {result.responseTime}s
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Response Time
              </p>
            </div>

          </div>

          <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
            <Database size={15} />
            Cache Status:

            <span className="font-mono text-blue-400">
              {result.cache}
            </span>
          </div>

          <div className="mt-6">

            <h3 className="mb-3 text-sm font-semibold text-white">
              Selected Supporting Evidence
            </h3>

            <div className="space-y-3">
              {result.evidence.map(id => {
                const document = analyzedDocuments.find(
                  doc => doc.id === id
                );

                return (
                  <div
                    key={id}
                    className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <CheckCircle2
                        size={16}
                        className="text-emerald-400"
                      />

                      <span className="font-mono text-sm font-semibold text-emerald-400">
                        {id}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-300">
                      {document?.text || "Document not found."}
                    </p>
                  </div>
                );
              })}
            </div>

          </div>

          <div className="mt-6 rounded-xl border border-slate-800 bg-[#080e1b]">

            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <span className="text-xs font-medium text-slate-400">
                API Response
              </span>

              <button
                type="button"
                onClick={copyResult}
                className="flex items-center gap-2 text-xs text-blue-400 hover:text-blue-300"
              >
                <Copy size={14} />
                {copied ? "Copied" : "Copy JSON"}
              </button>
            </div>

            <pre className="overflow-x-auto p-4 text-xs leading-relaxed text-emerald-400">
              {JSON.stringify(
                {
                  decision: result.decision,
                  evidence: result.evidence
                },
                null,
                2
              )}
            </pre>

          </div>

          <button
            type="button"
            onClick={() => onNavigate?.("evidence")}
            className="mt-5 flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300"
          >
            Explore Evidence
            <ArrowRight size={16} />
          </button>

        </section>
      )}

      <section className="rounded-2xl border border-slate-800 bg-[#111c2e]">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 p-5">

          <div>
            <h2 className="font-semibold text-white">
              Document Packet
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Edit any record to test counterfactual decisions.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2">
            <Search size={16} className="text-slate-500" />

            <input
              type="search"
              value={search}
              aria-label="Search documents"
              onChange={event => setSearch(event.target.value)}
              placeholder="Search documents..."
              className="w-40 bg-transparent text-xs text-white outline-none placeholder:text-slate-600"
            />
          </div>

        </div>

        <div className="max-h-[650px] space-y-3 overflow-y-auto p-5">

          {filteredDocuments.map(doc => {
            const isEvidence =
              result?.evidence.includes(doc.id);

            return (
              <div
                key={doc.id}
                className={`rounded-xl border p-4 ${
                  isEvidence
                    ? "border-emerald-500/30 bg-emerald-500/5"
                    : "border-slate-800 bg-slate-900/40"
                }`}
              >

                <div className="mb-3 flex items-center justify-between">

                  <div className="flex items-center gap-2">
                    <FileText
                      size={16}
                      className="text-blue-400"
                    />

                    <span className="font-mono text-xs font-semibold text-blue-400">
                      {doc.id}
                    </span>
                  </div>

                  {isEvidence && (
                    <span className="rounded-md bg-emerald-500/10 px-2 py-1 text-[10px] font-medium text-emerald-400">
                      SELECTED EVIDENCE
                    </span>
                  )}

                </div>

                <textarea
                  value={doc.text}
                  disabled={loading}
                  aria-label={`Document ${doc.id}`}
                  onChange={event =>
                    updateDocument(doc.id, event.target.value)
                  }
                  rows={3}
                  className="w-full resize-y rounded-lg border border-slate-800 bg-[#0b1220] p-3 text-xs leading-relaxed text-slate-300"
                />

              </div>
            );
          })}

          {filteredDocuments.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              No matching documents found.
            </p>
          )}

        </div>

        <div className="border-t border-slate-800 px-5 py-3 text-xs text-slate-500">
          Showing {filteredDocuments.length} of{" "}
          {payload.documents.length} documents
        </div>

      </section>

    </div>
  );
}