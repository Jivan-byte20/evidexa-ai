import { useState, useEffect, useCallback } from "react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import CaseAnalysis from "./pages/CaseAnalysis";
import EvidenceExplorer from "./pages/EvidenceExplorer";
import TestingLab from "./pages/TestingLab";
import APIPlayground from "./pages/APIPlayground";

import { checkHealth } from "./services/api";

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [serverStatus, setServerStatus] = useState("checking");
  const [latestAnalysis, setLatestAnalysis] = useState(null);

  const refreshHealth = useCallback(async () => {
    setServerStatus("checking");

    try {
      const response = await checkHealth();

      setServerStatus(
        response.status === "healthy"
          ? "online"
          : "offline"
      );

    } catch {
      setServerStatus("offline");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function initializeHealth() {
      try {
        const response = await checkHealth();

        if (!cancelled) {
          setServerStatus(
            response.status === "healthy"
              ? "online"
              : "offline"
          );
        }

      } catch {
        if (!cancelled) {
          setServerStatus("offline");
        }
      }
    }

    initializeHealth();

    return () => {
      cancelled = true;
    };
  }, []);

  function navigateTo(page) {
    setActivePage(page);
    setSidebarOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });
  }

  function handleAnalysisComplete(analysis) {
    setLatestAnalysis(analysis);
  }

  return (
    <div className="dashboard-background min-h-screen bg-[#080e1b] text-slate-100">

      <Sidebar
        activePage={activePage}
        onNavigate={navigateTo}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-w-0 lg:pl-64">

        <Header
          activePage={activePage}
          serverStatus={serverStatus}
          onMenuClick={() => setSidebarOpen(true)}
          onRefresh={refreshHealth}
        />

        <main className="mx-auto min-h-[calc(100vh-80px)] max-w-[1800px] p-4 sm:p-6 lg:p-8">

          <div hidden={activePage !== "dashboard"}>
            <Dashboard
              onNavigate={navigateTo}
            />
          </div>

          <div hidden={activePage !== "analysis"}>
            <CaseAnalysis
              onAnalysisComplete={handleAnalysisComplete}
              onNavigate={navigateTo}
            />
          </div>

          <div hidden={activePage !== "evidence"}>
            <EvidenceExplorer
              analysis={latestAnalysis}
              onNavigate={navigateTo}
            />
          </div>

          <div hidden={activePage !== "testing"}>
            <TestingLab />
          </div>

          <div hidden={activePage !== "api"}>
            <APIPlayground />
          </div>

          <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 py-5">

            <div>
              <p className="text-xs font-semibold tracking-wide text-slate-400">
                EVIDEXA AI
              </p>

              <p className="mt-1 text-[11px] text-slate-600">
                Every Record Analyzed. Every Decision Proven.
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs text-slate-500">
                Context War Edition
              </p>

              <p className="mt-1 font-mono text-[10px] text-slate-600">
                Version 1.0.0
              </p>
            </div>

          </footer>

        </main>

      </div>

    </div>
  );
}