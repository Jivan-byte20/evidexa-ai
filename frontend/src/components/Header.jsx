import {
  Menu,
  RefreshCw,
  Activity,
  ChevronRight,
  CircleAlert
} from "lucide-react";

const pageTitles = {
  dashboard: "Overview",
  analysis: "Case Analysis",
  evidence: "Evidence Explorer",
  testing: "Testing Lab",
  api: "API Playground"
};

export default function Header({
  activePage = "dashboard",
  serverStatus = "checking",
  onMenuClick,
  onRefresh
}) {
  const isOnline = serverStatus === "online";
  const isChecking = serverStatus === "checking";

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-3 border-b border-slate-800 bg-[#080e1b]/90 px-4 backdrop-blur-xl sm:px-6">

      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-lg border border-slate-800 p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div className="min-w-0">
          <div className="mb-1 hidden items-center gap-2 text-[11px] text-slate-500 sm:flex">
            <span>Workspace</span>

            <ChevronRight size={12} />

            <span className="text-slate-400">
              {pageTitles[activePage] || "Overview"}
            </span>
          </div>

          <h2 className="truncate text-lg font-semibold tracking-tight text-white sm:text-xl">
            {pageTitles[activePage] || "Overview"}
          </h2>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <div
          role="status"
          className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
            isOnline
              ? "border-emerald-500/20 bg-emerald-500/5"
              : isChecking
                ? "border-amber-500/20 bg-amber-500/5"
                : "border-red-500/20 bg-red-500/5"
          }`}
        >
          {isOnline ? (
            <Activity size={15} className="text-emerald-400" />
          ) : isChecking ? (
            <RefreshCw
              size={15}
              className="animate-spin text-amber-400"
            />
          ) : (
            <CircleAlert size={15} className="text-red-400" />
          )}

          <span
            className={`text-xs font-medium ${
              isOnline
                ? "text-emerald-400"
                : isChecking
                  ? "text-amber-400"
                  : "text-red-400"
            }`}
          >
            {isOnline
              ? "Backend Online"
              : isChecking
                ? "Connecting"
                : "Backend Offline"}
          </span>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isChecking}
          aria-label="Refresh backend connection"
          title="Refresh backend connection"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-900/60 text-slate-400 transition-all hover:border-blue-500/40 hover:text-blue-400"
        >
          <RefreshCw
            size={17}
            className={isChecking ? "animate-spin" : ""}
          />
        </button>

        <div className="hidden h-8 w-px bg-slate-800 md:block" />

        <div className="hidden items-center gap-3 md:flex">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-sm font-bold text-blue-400">
            EA
          </div>

          <div className="hidden xl:block">
            <p className="text-xs font-semibold text-slate-200">
              EVIDEXA AI
            </p>

            <p className="mt-1 text-[10px] text-slate-500">
              Context War
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}