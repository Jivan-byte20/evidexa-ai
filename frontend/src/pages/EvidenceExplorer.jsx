import { useState } from "react";

import {
  FileSearch,
  FileText,
  ShieldCheck,
  Search,
  CheckCircle2,
  Layers3,
  ArrowRight,
  Filter,
  Info
} from "lucide-react";

import DecisionBadge from "../components/DecisionBadge";
import StatCard from "../components/StatCard";

const filters = [
  { id: "all", label: "All Documents" },
  { id: "selected", label: "Selected Evidence" },
  { id: "unselected", label: "Unselected Documents" }
];

export default function EvidenceExplorer({
  analysis,
  onNavigate
}) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  if (!analysis?.payload || !analysis?.result) {
    return (
      <div className="animate-fade-in space-y-6">

        <section className="rounded-2xl border border-blue-500/20 bg-gradient-to-br from-[#142844] to-[#111c2e] p-6">

          <div className="flex items-start gap-4">
            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
              <FileSearch size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-white">
                Evidence Explorer
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Inspect the documents supporting an AI decision.
              </p>
            </div>
          </div>

        </section>

        <section className="flex flex-col items-center rounded-2xl border border-slate-800 bg-[#111c2e] px-6 py-16 text-center">

          <div className="mb-5 rounded-2xl bg-blue-500/10 p-5 text-blue-400">
            <FileSearch size={40} />
          </div>

          <h2 className="text-xl font-semibold text-white">
            No Analysis Available
          </h2>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
            Run a case analysis to inspect the selected evidence
            and explore the original document packet.
          </p>

          <button
            type="button"
            onClick={() => onNavigate?.("analysis")}
            className="mt-6 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Analyze a Case
            <ArrowRight size={16} />
          </button>

        </section>

      </div>
    );
  }

  const { payload, result } = analysis;

  const documents = payload.documents;

  const evidenceIds = new Set(result.evidence);

  const selectedDocuments = documents.filter(
    doc => evidenceIds.has(doc.id)
  );

  const unselectedDocuments = documents.filter(
    doc => !evidenceIds.has(doc.id)
  );

  const evidencePercentage = documents.length
    ? (selectedDocuments.length / documents.length) * 100
    : 0;

  const filteredDocuments = documents.filter(doc => {
    const isSelected = evidenceIds.has(doc.id);

    const matchesFilter =
      filter === "all" ||
      (filter === "selected" && isSelected) ||
      (filter === "unselected" && !isSelected);

    const matchesSearch = `${doc.id} ${doc.text}`
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="animate-fade-in space-y-6">

      <section className="rounded-2xl border border-blue-500/20 bg-gradient-to-br from-[#142844] to-[#111c2e] p-6">

        <div className="flex flex-wrap items-start justify-between gap-4">

          <div className="flex items-start gap-4">

            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
              <FileSearch size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-white">
                Evidence Explorer
              </h1>

              <p className="mt-2 text-sm text-slate-400">
                Inspect selected evidence and original records.
              </p>
            </div>

          </div>

          <DecisionBadge
            decision={result.decision}
            size="lg"
          />

        </div>

        <div className="mt-5 rounded-xl border border-slate-700/60 bg-slate-900/40 p-4">

          <p className="font-mono text-xs text-blue-400">
            {payload.case_id}
          </p>

          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {payload.question}
          </p>

        </div>

      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Documents"
          value={documents.length}
          subtitle="Original case packet"
          icon={Layers3}
          color="blue"
        />

        <StatCard
          title="Selected Evidence"
          value={selectedDocuments.length}
          subtitle="Documents cited by the AI"
          icon={CheckCircle2}
          color="green"
        />

        <StatCard
          title="Unselected Documents"
          value={unselectedDocuments.length}
          subtitle="Records not cited in the response"
          icon={FileText}
          color="purple"
        />

        <StatCard
          title="Evidence Selection Ratio"
          value={`${evidencePercentage.toFixed(1)}%`}
          subtitle="Selected records relative to packet size"
          icon={Filter}
          color="amber"
          progress={evidencePercentage}
        />

      </div>

      <section className="rounded-2xl border border-slate-800 bg-[#111c2e] p-5">

        <div className="mb-5 flex items-center gap-3">

          <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
            <ShieldCheck size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-white">
              Selected Evidence
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Original document text cited in the AI response
            </p>
          </div>

        </div>

        <div className="grid gap-4 lg:grid-cols-2">

          {selectedDocuments.map(doc => (
            <article
              key={doc.id}
              className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4"
            >

              <div className="mb-3 flex items-center justify-between gap-2">

                <div className="flex items-center gap-2">
                  <CheckCircle2
                    size={18}
                    className="text-emerald-400"
                  />

                  <span className="font-mono text-sm font-bold text-emerald-400">
                    {doc.id}
                  </span>
                </div>

                <span className="rounded-md bg-emerald-500/10 px-2 py-1 text-[10px] font-medium text-emerald-400">
                  CITED EVIDENCE
                </span>

              </div>

              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                {doc.text}
              </p>

            </article>
          ))}

        </div>

      </section>

      <section className="rounded-2xl border border-slate-800 bg-[#111c2e]">

        <div className="border-b border-slate-800 p-5">

          <h2 className="font-semibold text-white">
            Document Explorer
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Search and filter the analyzed document packet.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

            <div className="flex flex-wrap gap-2">

              {filters.map(item => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setFilter(item.id)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    filter === item.id
                      ? "border-blue-500/30 bg-blue-500/10 text-blue-400"
                      : "border-slate-700 text-slate-400 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}

            </div>

            <div className="flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0b1220] px-3 py-2">

              <Search
                size={16}
                className="text-slate-500"
              />

              <input
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                aria-label="Search analyzed documents"
                placeholder="Search documents..."
                className="w-40 bg-transparent text-xs text-white outline-none placeholder:text-slate-600"
              />

            </div>

          </div>

        </div>

        <div className="max-h-[650px] space-y-3 overflow-y-auto p-5">

          {filteredDocuments.map(doc => {
            const isSelected = evidenceIds.has(doc.id);

            return (
              <article
                key={doc.id}
                className={`rounded-xl border p-4 ${
                  isSelected
                    ? "border-emerald-500/20 bg-emerald-500/5"
                    : "border-slate-800 bg-slate-900/40"
                }`}
              >

                <div className="mb-3 flex items-center justify-between gap-3">

                  <div className="flex items-center gap-2">

                    <FileText
                      size={17}
                      className={
                        isSelected
                          ? "text-emerald-400"
                          : "text-slate-500"
                      }
                    />

                    <span className="font-mono text-sm font-semibold text-slate-200">
                      {doc.id}
                    </span>

                  </div>

                  <span
                    className={`rounded-md px-2 py-1 text-[10px] font-medium ${
                      isSelected
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {isSelected ? "SELECTED" : "NOT CITED"}
                  </span>

                </div>

                <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
                  {doc.text}
                </p>

              </article>
            );
          })}

          {filteredDocuments.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-500">
              No documents match the selected filters.
            </p>
          )}

        </div>

        <div className="border-t border-slate-800 px-5 py-3 text-xs text-slate-500">
          Showing {filteredDocuments.length} of{" "}
          {documents.length} documents
        </div>

      </section>

      <div className="flex items-start gap-3 rounded-xl border border-blue-500/10 bg-blue-500/5 p-4">

        <Info
          size={18}
          className="mt-0.5 shrink-0 text-blue-400"
        />

        <div>
          <p className="text-xs font-semibold text-blue-400">
            Evidence Transparency
          </p>

          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Selected documents are the records explicitly cited
            by the AI. Unselected documents are not necessarily
            irrelevant, incorrect or superseded. The selection
            ratio measures evidence compactness, not accuracy.
          </p>
        </div>

      </div>

    </div>
  );
}