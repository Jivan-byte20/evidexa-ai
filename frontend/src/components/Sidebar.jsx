import {
  ShieldCheck,
  LayoutDashboard,
  ScanSearch,
  FileSearch,
  FlaskConical,
  Code2,
  ChevronRight,
  X,
  Cpu
} from "lucide-react";

const navigation = [
  {
    id: "dashboard",
    label: "Overview",
    icon: LayoutDashboard
  },
  {
    id: "analysis",
    label: "Case Analysis",
    icon: ScanSearch
  },
  {
    id: "evidence",
    label: "Evidence Explorer",
    icon: FileSearch
  },
  {
    id: "testing",
    label: "Testing Lab",
    icon: FlaskConical
  },
  {
    id: "api",
    label: "API Playground",
    icon: Code2
  }
];

export default function Sidebar({
  activePage = "dashboard",
  onNavigate,
  isOpen = false,
  onClose
}) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-dvh w-64 flex-col border-r border-slate-800 bg-[#0b1220] transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-7">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/20">
            <ShieldCheck size={25} className="text-white" />
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold tracking-tight text-white">
              EVIDEXA
              <span className="ml-1 text-blue-400">AI</span>
            </h1>

            <p className="text-[10px] tracking-wide text-slate-500">
              EVIDENCE INTELLIGENCE
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="text-slate-400 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-6">
          <p className="mb-4 px-3 text-[10px] font-semibold tracking-[0.18em] text-slate-500">
            WORKSPACE
          </p>

          <nav aria-label="Main navigation" className="space-y-2">
            {navigation.map(item => {
              const Icon = item.icon;
              const isActive = activePage === item.id;

              return (
                <button
                  type="button"
                  key={item.id}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => {
                    onNavigate?.(item.id);
                    onClose?.();
                  }}
                  className={`group flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "border-blue-500/20 bg-blue-500/10 text-blue-400"
                      : "border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-white"
                  }`}
                >
                  <Icon size={19} />

                  <span className="flex-1">
                    {item.label}
                  </span>

                  {isActive && (
                    <ChevronRight size={15} />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="mb-3 flex items-center gap-2">
              <Cpu size={17} className="text-blue-400" />

              <span className="text-xs font-semibold text-slate-200">
                AI Decision Engine
              </span>
            </div>

            <p className="text-xs leading-relaxed text-slate-500">
              Every Record Analyzed.
              <br />
              Every Decision Proven.
            </p>

            <div className="mt-3 border-t border-slate-800 pt-3">
              <span className="text-[10px] tracking-wide text-slate-400">
                CONTEXT WAR EDITION
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 px-5 py-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              EVIDEXA AI
            </span>

            <span className="rounded-md bg-slate-800 px-2 py-1 text-[10px] text-slate-400">
              v1.0.0
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}