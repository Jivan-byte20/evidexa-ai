import { useState } from "react";

import {
  Code2,
  Send,
  Copy,
  RotateCcw,
  LoaderCircle,
  Terminal,
  Clock3,
  Database,
  CheckCircle2,
  AlertTriangle,
  Braces,
  Globe,
  FileJson
} from "lucide-react";

import { analyzeCase } from "../services/api";
import DecisionBadge from "../components/DecisionBadge";
import dataset from "../data/testCases.json";

const defaultPayload = {
  case_id: "PLAYGROUND_001",
  question: dataset.question,
  documents: dataset.baseDocuments.map(doc => ({
    id: doc.id,
    text: doc.text
  }))
};

const defaultRequest = JSON.stringify(
  defaultPayload,
  null,
  2
);

const apiBaseUrl = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/+$/, "");

const endpoint = `${apiBaseUrl}/api/context-war`;

export default function APIPlayground() {
  const [request, setRequest] = useState(defaultRequest);
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  function resetRequest() {
    setRequest(defaultRequest);
    setResponse(null);
    setError("");
    setCopied("");
  }

  function updateRequest(value) {
    setRequest(value);
    setResponse(null);
    setError("");
    setCopied("");
  }

  function formatRequest() {
    try {
      setRequest(
        JSON.stringify(JSON.parse(request), null, 2)
      );

      setError("");

    } catch {
      setError("Invalid JSON. Please check the request syntax.");
    }
  }

  async function copyText(text, type) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);

    } catch {
      setError("Unable to copy text to the clipboard.");
    }
  }

  async function sendRequest() {
    if (loading) return;

    setError("");
    setResponse(null);
    setCopied("");

    let payload;

    try {
      payload = JSON.parse(request);

    } catch {
      setError("Invalid JSON. Please correct the request body.");
      return;
    }

    if (
      !payload ||
      typeof payload.case_id !== "string" ||
      !payload.case_id.trim() ||
      typeof payload.question !== "string" ||
      !payload.question.trim() ||
      !Array.isArray(payload.documents) ||
      payload.documents.length === 0
    ) {
      setError(
        "Request must contain case_id, question and a non-empty documents array."
      );

      return;
    }

    const validDocuments = payload.documents.every(
      doc =>
        doc &&
        typeof doc.id === "string" &&
        doc.id.trim() &&
        typeof doc.text === "string" &&
        doc.text.trim()
    );

    if (!validDocuments) {
      setError(
        "Every document must contain a valid id and text."
      );

      return;
    }

    const ids = payload.documents.map(doc => doc.id);

    if (new Set(ids).size !== ids.length) {
      setError("Duplicate document IDs are not allowed.");
      return;
    }

    setLoading(true);

    try {
      const result = await analyzeCase(payload);

      setResponse(result);

    } catch (err) {
      setError(
        err.message || "API request failed."
      );

    } finally {
      setLoading(false);
    }
  }

  const responseBody = response
    ? JSON.stringify(
        {
          decision: response.decision,
          evidence: response.evidence
        },
        null,
        2
      )
    : "";

  const curlExample = `curl -X POST "${apiBaseUrl || window.location.origin}/api/context-war" -H "Content-Type: application/json" -d @request.json`;

  return (
    <div className="animate-fade-in space-y-6">

      <section className="rounded-2xl border border-blue-500/20 bg-gradient-to-br from-[#142844] to-[#111c2e] p-6">

        <div className="flex items-start gap-4">

          <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
            <Code2 size={28} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white">
              API Playground
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Send custom document packets directly to the
              EVIDEXA AI decision engine and inspect the
              returned JSON response.
            </p>
          </div>

        </div>

      </section>

      <section className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5">

        <div className="mb-4 flex items-center gap-2">

          <Globe
            size={18}
            className="text-blue-400"
          />

          <h2 className="font-semibold text-white">
            API Endpoint
          </h2>

        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-700 bg-[#080e1b] p-3">

          <span className="rounded-lg bg-emerald-500/10 px-3 py-2 font-mono text-xs font-bold text-emerald-400">
            POST
          </span>

          <code className="min-w-0 flex-1 break-all text-xs text-blue-400 sm:text-sm">
            {endpoint}
          </code>

          <button
            type="button"
            onClick={() =>
              copyText(
                `${apiBaseUrl || window.location.origin}/api/context-war`,
                "endpoint"
              )
            }
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-400 hover:text-white"
          >
            <Copy size={14} />
            {copied === "endpoint" ? "Copied" : "Copy"}
          </button>

        </div>

        <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">

          <span>Content-Type: application/json</span>

          <span className="text-slate-700">|</span>

          <span>Response: JSON</span>

        </div>

      </section>

      <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">

        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-[#111c2e]">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 p-4">

            <div className="flex items-center gap-2">

              <Braces
                size={19}
                className="text-blue-400"
              />

              <h2 className="text-sm font-semibold text-white">
                Request Body
              </h2>

            </div>

            <div className="flex flex-wrap gap-2">

              <button
                type="button"
                disabled={loading}
                onClick={formatRequest}
                className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-400 hover:text-white"
              >
                Format JSON
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={resetRequest}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-400 hover:text-white"
              >
                <RotateCcw size={13} />
                Reset
              </button>

              <button
                type="button"
                onClick={() =>
                  copyText(request, "request")
                }
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-400 hover:text-white"
              >
                <Copy size={13} />
                {copied === "request" ? "Copied" : "Copy"}
              </button>

            </div>

          </div>

          <textarea
            value={request}
            disabled={loading}
            onChange={event =>
              updateRequest(event.target.value)
            }
            aria-label="JSON request body"
            spellCheck={false}
            className="block h-[500px] w-full resize-y bg-[#080e1b] p-4 font-mono text-xs leading-relaxed text-blue-300 outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 p-4">

            <span className="text-xs text-slate-500">
              Editable JSON request
            </span>

            <button
              type="button"
              disabled={loading}
              onClick={sendRequest}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500"
            >
              {loading ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Send size={17} />
              )}

              {loading ? "Sending..." : "Send Request"}
            </button>

          </div>

        </section>

        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-[#111c2e]">

          <div className="flex items-center justify-between gap-3 border-b border-slate-800 p-4">

            <div className="flex items-center gap-2">

              <Terminal
                size={19}
                className="text-emerald-400"
              />

              <h2 className="text-sm font-semibold text-white">
                API Response
              </h2>

            </div>

            {response && (
              <button
                type="button"
                onClick={() =>
                  copyText(responseBody, "response")
                }
                className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-400 hover:text-white"
              >
                <Copy size={14} />

                {copied === "response"
                  ? "Copied"
                  : "Copy JSON"}
              </button>
            )}

          </div>

          <div className="min-h-[500px] bg-[#080e1b] p-5">

            {loading ? (
              <div
                role="status"
                className="flex min-h-[440px] flex-col items-center justify-center text-center"
              >

                <LoaderCircle
                  size={38}
                  className="animate-spin text-blue-400"
                />

                <p className="mt-5 text-sm font-medium text-white">
                  Processing API Request
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Waiting for the decision engine...
                </p>

              </div>
            ) : error ? (
              <div
                role="alert"
                className="rounded-xl border border-red-500/20 bg-red-500/5 p-4"
              >

                <div className="flex items-center gap-2 text-red-400">
                  <AlertTriangle size={18} />

                  <span className="text-sm font-semibold">
                    Request Failed
                  </span>
                </div>

                <p className="mt-3 break-words text-xs leading-relaxed text-slate-400">
                  {error}
                </p>

              </div>
            ) : response ? (
              <div className="animate-fade-in space-y-5">

                <div className="flex flex-wrap items-center justify-between gap-3">

                  <span className="flex items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 font-mono text-xs font-semibold text-emerald-400">
                    <CheckCircle2 size={15} />
                    HTTP {response.status}
                  </span>

                  <DecisionBadge
                    decision={response.decision}
                    size="sm"
                  />

                </div>

                <div className="grid grid-cols-2 gap-3">

                  <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">

                    <Clock3
                      size={17}
                      className="mb-3 text-amber-400"
                    />

                    <p className="text-lg font-bold text-white">
                      {response.responseTime}s
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Response Time
                    </p>

                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">

                    <Database
                      size={17}
                      className="mb-3 text-blue-400"
                    />

                    <p className="text-lg font-bold text-white">
                      {response.cache}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Cache Status
                    </p>

                  </div>

                </div>

                <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/40 p-4 font-mono text-sm leading-relaxed text-emerald-400">
                  {responseBody}
                </pre>

                <p className="text-xs leading-relaxed text-slate-500">
                  The response body above contains only the
                  competition-required decision and evidence fields.
                </p>

              </div>
            ) : (
              <div className="flex min-h-[440px] flex-col items-center justify-center text-center">

                <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
                  <FileJson
                    size={38}
                    className="text-slate-600"
                  />
                </div>

                <p className="mt-5 text-sm font-medium text-slate-300">
                  Awaiting API Request
                </p>

                <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-500">
                  Edit the JSON request and click Send Request
                  to receive an AI-generated decision.
                </p>

              </div>
            )}

          </div>

        </section>

      </div>

      <section className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5">

        <h2 className="font-semibold text-white">
          API Documentation
        </h2>

        <p className="mt-2 text-xs text-slate-500">
          EVIDEXA AI Context War request and response contract.
        </p>

        <div className="mt-5 overflow-x-auto">

          <table className="w-full min-w-[520px] text-left text-xs">

            <thead className="border-b border-slate-800 text-slate-500">
              <tr>
                <th className="px-3 py-3">Field</th>
                <th className="px-3 py-3">Type</th>
                <th className="px-3 py-3">Description</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800 text-slate-400">

              <tr>
                <td className="px-3 py-4 font-mono text-blue-400">
                  case_id
                </td>
                <td className="px-3 py-4">String</td>
                <td className="px-3 py-4">
                  Unique case identifier
                </td>
              </tr>

              <tr>
                <td className="px-3 py-4 font-mono text-blue-400">
                  question
                </td>
                <td className="px-3 py-4">String</td>
                <td className="px-3 py-4">
                  Eligibility question
                </td>
              </tr>

              <tr>
                <td className="px-3 py-4 font-mono text-blue-400">
                  documents
                </td>
                <td className="px-3 py-4">Array</td>
                <td className="px-3 py-4">
                  Records containing unique id and text
                </td>
              </tr>

              <tr>
                <td className="px-3 py-4 font-mono text-emerald-400">
                  decision
                </td>
                <td className="px-3 py-4">Enum</td>
                <td className="px-3 py-4">
                  eligible, ineligible or insufficient_info
                </td>
              </tr>

              <tr>
                <td className="px-3 py-4 font-mono text-emerald-400">
                  evidence
                </td>
                <td className="px-3 py-4">Array</td>
                <td className="px-3 py-4">
                  One to five distinct document IDs
                </td>
              </tr>

            </tbody>

          </table>

        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-800 bg-[#080e1b]">

          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">

            <span className="text-xs font-medium text-slate-400">
              cURL Example
            </span>

            <button
              type="button"
              onClick={() =>
                copyText(curlExample, "curl")
              }
              className="flex items-center gap-2 text-xs text-blue-400"
            >
              <Copy size={14} />
              {copied === "curl" ? "Copied" : "Copy"}
            </button>

          </div>

          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-blue-300">
            {curlExample}
          </pre>

        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          Save the request JSON as request.json before running
          the cURL example. Live requests consume model API quota.
        </p>

      </section>

    </div>
  );
}