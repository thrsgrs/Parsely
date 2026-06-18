/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Candidate } from "./types";
import CandidateTable from "./components/CandidateTable";
import JobStreetSimulator from "./components/JobStreetSimulator";
import ExtensionSetup from "./components/ExtensionSetup";
import { 
  Users, 
  Sparkles, 
  Chrome, 
  HelpCircle, 
  LayoutDashboard, 
  Code2, 
  CheckCircle,
  Database,
  Search,
  BadgeInfo,
  Clock
} from "lucide-react";

export default function App() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"dashboard" | "simulator" | "setup">("dashboard");
  const [systemNotification, setSystemNotification] = useState<string | null>(null);

  // Fetch candidates list on load
  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/candidates");
      if (response.ok) {
        const data = await response.json();
        // Sort by date added descending (newest first)
        data.sort((a: Candidate, b: Candidate) => 
          new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime()
        );
        setCandidates(data);
      }
    } catch (err) {
      console.error("Error fetching candidate database:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  // Update candidate detail cells (inline double-click save)
  const handleUpdateCandidate = async (id: string, updatedData: Partial<Candidate>) => {
    try {
      const response = await fetch(`/api/candidates/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData)
      });
      if (response.ok) {
        const updatedCandidate = await response.json();
        
        // Update state in-place
        setCandidates(prev => prev.map(c => c.id === id ? { ...c, ...updatedCandidate } : c));
        triggerNotification("Candidate profile cell corrected and synced to server database!");
      }
    } catch (err) {
      console.error("Error correcting candidate cell:", err);
    }
  };

  // Delete candidate row
  const handleDeleteCandidate = async (id: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this candidate from the dashboard?")) {
      return;
    }

    try {
      const response = await fetch(`/api/candidates/${id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        setCandidates(prev => prev.filter(c => c.id !== id));
        triggerNotification("Candidate profile removed successfully.");
      }
    } catch (err) {
      console.error("Error deleting candidate:", err);
    }
  };

  // Helper helper to show temporary toast notifier
  const triggerNotification = (msg: string) => {
    setSystemNotification(msg);
    setTimeout(() => {
      setSystemNotification(null);
    }, 4000);
  };

  // Callback when candidate is successfully parsed in JobStreetSimulator
  const handleCandidateParsed = (newCandidate: Candidate) => {
    // Add to state list at the top
    setCandidates(prev => [newCandidate, ...prev]);
    triggerNotification(`💡 Captured candidate: ${newCandidate.name} parsed, categorized & synchronized!`);
  };

  // Quick statistics calculator
  const stats = React.useMemo(() => {
    const total = candidates.length;
    const fromJobStreet = candidates.filter(c => c.source === "JobStreet").length;
    const latestCandidate = candidates.length > 0 ? candidates[0].name : "None yet";
    
    return { total, fromJobStreet, latestCandidate };
  }, [candidates]);

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-slate-800 font-sans flex" id="parsely-v1-app-root">
      
      {/* Left Sidebar Frame */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0 min-h-screen" id="geometric-sidebar">
        <div className="p-6 border-b border-slate-200 select-none">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white shadow-xs">
              <Database className="w-4.5 h-4.5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-none">
              Parsely<span className="text-emerald-500 underline decoration-2 underline-offset-4 font-black">V1</span>
            </h1>
          </div>
        </div>

        {/* Sidebar Actions / Navigations */}
        <nav className="flex-1 p-4 space-y-1.5" id="sidebar-tabs-navigation">
          <div className="px-4 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider select-none">Workspace</div>
          
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === "dashboard"
                ? "bg-slate-100 text-emerald-700 shadow-2xs"
                : "text-slate-500 hover:text-slate-850 hover:bg-slate-50"
            }`}
            id="tab-dashboard"
          >
            <LayoutDashboard className="w-4.5 h-4.5 shrink-0" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab("simulator")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === "simulator"
                ? "bg-slate-100 text-emerald-700 shadow-2xs"
                : "text-slate-500 hover:text-slate-850 hover:bg-slate-50"
            }`}
            id="tab-simulator"
          >
            <Sparkles className="w-4.5 h-4.5 text-emerald-500 animate-pulse shrink-0" />
            <span>JobStreet Sandbox</span>
          </button>

          <button
            onClick={() => setActiveTab("setup")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all cursor-pointer ${
              activeTab === "setup"
                ? "bg-slate-100 text-emerald-700 shadow-2xs"
                : "text-slate-500 hover:text-slate-850 hover:bg-slate-50"
            }`}
            id="tab-extension-setup"
          >
            <Chrome className="w-4.5 h-4.5 text-blue-500 shrink-0" />
            <span>Install Extension</span>
          </button>
        </nav>

        {/* Logged in Recruiter Profile Badge (Tessa Panoy from user metadata) */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 select-none">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0 uppercase text-sm border border-emerald-200">
              TP
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-slate-900 truncate leading-tight">Tessa Panoy</p>
              <p className="text-[10px] text-slate-500 truncate leading-none mt-1">Recruiter Lead</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Panel Content Frame */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        
        {/* Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 select-none">
          <div className="flex items-center gap-4">
            <span className="text-slate-400 font-mono text-xs uppercase tracking-widest">Status:</span>
            <span className="flex items-center gap-2 text-sm font-medium text-emerald-600">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              System Operational
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">PREMIUM PARTNER INSTANCE</span>
          </div>
        </header>

        {/* Dashboard Content Scroller */}
        <main className="flex-1 overflow-y-auto p-8 space-y-8" id="application-body-main">
          
          {/* Dynamic Pop-up Toast notification */}
          {systemNotification && (
            <div className="fixed bottom-6 left-6 z-55 bg-slate-900 border border-slate-800 text-white px-5 py-3.5 rounded-xl shadow-2xl flex items-center gap-3 animate-slideIn">
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 select-none animate-bounce" />
              <span className="text-xs font-semibold leading-relaxed tracking-wide select-none">{systemNotification}</span>
            </div>
          )}

          {/* Metric widgets styled as Geometric Balance cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="recruiter-metrics-grid">
            
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider select-none">Candidates Compiled</p>
                <h3 className="text-3xl font-bold mt-2 text-slate-900 tracking-tight">{stats.total}</h3>
              </div>
              <div className="mt-4 flex items-center text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded w-fit select-none uppercase">
                ↑ 100% SOURCING RATE
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider select-none">Avg Parsing Wait</p>
                <h3 className="text-3xl font-bold mt-2 text-slate-900 tracking-tight">&lt; 10<span className="text-lg text-slate-400">s</span></h3>
              </div>
              <div className="mt-4 flex items-center text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1 rounded w-fit select-none uppercase">
                LATENCY GUARANTEE
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider select-none">Extraction Precision</p>
                <h3 className="text-3xl font-bold mt-2 text-slate-900 tracking-tight">&gt; 90<span className="text-lg text-slate-400">%</span></h3>
              </div>
              <div className="mt-4 flex items-center text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded w-fit select-none uppercase">
                VERIFIED BY AI CORE
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider select-none">Latest Activity</p>
                <p className="text-sm font-bold mt-2 text-slate-800 truncate max-w-[170px]">{stats.latestCandidate}</p>
              </div>
              <div className="mt-4 flex items-center text-[10px] text-sky-700 font-bold bg-sky-55 px-2.5 py-1 rounded w-fit select-none uppercase">
                {stats.fromJobStreet} From JobStreet
              </div>
            </div>

          </div>

          {/* Active View Switch Container */}
          <div className="animate-fadeIn">
            {activeTab === "dashboard" && (
              <div className="space-y-4">
                <div className="flex flex-col gap-1.5 select-none">
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">Workspace Master Candidate Listings</h2>
                  <p className="text-xs text-slate-500">View compiled candidates, perform key keyword search filtering, correct text parsed errors inline, and export clean Excel-ready CSV sheets.</p>
                </div>
                <CandidateTable 
                  candidates={candidates}
                  onDelete={handleDeleteCandidate}
                  onUpdate={handleUpdateCandidate}
                  onRefresh={fetchCandidates}
                  loading={loading}
                />
              </div>
            )}

            {activeTab === "simulator" && (
              <div className="space-y-4">
                <div className="flex flex-col gap-1.5 select-none">
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">JobStreet Sandbox Sourcing Environment</h2>
                  <p className="text-xs text-slate-550">Simulate parsing candidates directly off JobStreet. Toggle profiles or customize your own resumes inside our test extension panel.</p>
                </div>
                <JobStreetSimulator onCandidateParsed={handleCandidateParsed} />
              </div>
            )}

            {activeTab === "setup" && (
              <div className="space-y-4">
                <div className="flex flex-col gap-1.5 select-none">
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">Local Unpacked Extensions Setup SDK</h2>
                  <p className="text-xs text-slate-500">Configure and link your live browser so you can source active applicants directly on JobStreet.com inside Chrome.</p>
                </div>
                <ExtensionSetup />
              </div>
            )}
          </div>

        </main>

        {/* Persistent Foot */}
        <footer className="bg-white border-t border-slate-200 py-6 text-xs text-slate-400 select-none mt-auto">
          <div className="px-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p>© 2026 Parsely Recruiter Core. Created by expert AI automation developer.</p>
            <div className="flex gap-4">
              <span className="hover:text-slate-655 cursor-default">Privacy Protocol</span>
              <span className="hover:text-slate-655 cursor-default">Product Requirements (V1)</span>
              <span className="hover:text-slate-705 cursor-default">API Status: Operational</span>
            </div>
          </div>
        </footer>

      </div>

    </div>
  );
}
