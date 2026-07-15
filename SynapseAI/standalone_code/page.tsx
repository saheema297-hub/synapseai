"use client";

import React, { useState, useEffect } from "react";
import { 
  Activity, 
  ShieldAlert, 
  Brain, 
  Zap, 
  Play, 
  CheckCircle2, 
  Lock, 
  Search, 
  RefreshCw, 
  Terminal, 
  AlertTriangle, 
  TrendingUp, 
  Database,
  Globe
} from "lucide-react";

interface ThreatLog {
  id: string;
  timestamp: string;
  username: string;
  sourceIp: string;
  location: string;
  ipDistance: number;
  payloadSize: number;
  encrypted: bool;
  amount: number;
  failedLogins: number;
  anomalyScore?: number;
  isAnomaly?: boolean;
  isQuantumHndl?: boolean;
  threatType?: string;
  explanation?: string;
}

export default function CyberDashboard() {
  const [logs, setLogs] = useState<ThreatLog[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLog, setSelectedLog] = useState<ThreatLog | null>(null);

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    threats: 0,
    quantum: 0
  });

  const fetchStream = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/generate-data");
      const data = await res.json();
      setLogs(data);
      setStats({ total: data.length, threats: 0, quantum: 0 });
    } catch (err) {
      console.error("Local FastAPI server offline or unreachable", err);
    } finally {
      setLoading(false);
    }
  };

  const triggerAnalysis = async () => {
    setAnalyzing(true);
    try {
      const res = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(logs)
      });
      const data = await res.json();
      setLogs(data);
      
      const threats = data.filter((d: any) => d.isAnomaly).length;
      const quantum = data.filter((d: any) => d.threatType === "Quantum HNDL Threat").length;
      setStats({ total: data.length, threats, quantum });

      const defaultFocus = data.find((d: any) => d.isAnomaly);
      if (defaultFocus) setSelectedLog(defaultFocus);
    } catch (err) {
      console.error("Error connecting to analyze API on FastAPI backend", err);
    } finally {
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    fetchStream();
  }, []);

  const filtered = logs.filter(log => 
    log.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.sourceIp.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#07080d] text-gray-100 font-sans antialiased p-6 space-y-6">
      
      {/* Header */}
      <header className="flex items-center justify-between border-b border-[#141824] pb-5">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <ShieldAlert className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              SYNAPSE LOCAL PROTOTYPE
            </h1>
            <p className="text-xs text-gray-400">FastAPI & Next.js Local Coordination Pipeline</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={fetchStream}
            disabled={loading || analyzing}
            className="flex items-center space-x-2 px-3 py-2 text-xs bg-[#11131c] border border-[#1d2235] hover:bg-[#1a1e2f] transition rounded-lg"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Generate Stream</span>
          </button>
          
          <button 
            onClick={triggerAnalysis}
            disabled={loading || analyzing}
            className="flex items-center space-x-2 px-4 py-2 text-xs bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition font-medium text-white shadow-lg rounded-lg"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Trigger Analysis</span>
          </button>
        </div>
      </header>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* System Status Bento Box */}
        <div className="md:col-span-1 rounded-2xl bg-[#0b0c13] border border-[#141824] p-5 flex flex-col justify-between h-[200px]">
          <div>
            <div className="flex items-center justify-between text-xs font-mono text-gray-400 mb-2">
              <span className="flex items-center gap-1.5"><Terminal className="w-3.5 h-3.5" /> status_monitor</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            </div>
            <h3 className="font-semibold text-white">Telemetry Active</h3>
            <p className="text-xs text-gray-400 mt-1">Listening on local socket port 8000. Ready to ingest merged packet captures.</p>
          </div>
          <div className="text-[10px] font-mono text-gray-500">FastAPI Pipeline Connected</div>
        </div>

        {/* High-Level Metric Card: Total */}
        <div className="rounded-2xl bg-[#0b0c13] border border-[#141824] p-5 flex flex-col justify-between h-[200px]">
          <div className="flex items-center justify-between text-xs font-mono text-blue-400">
            <span>TOTAL EVENT INGRESS</span>
            <Database className="w-4 h-4" />
          </div>
          <div className="text-5xl font-light text-white">{stats.total}</div>
          <p className="text-xs text-gray-400">Total correlated logs ingested into dataframe</p>
        </div>

        {/* High-Level Metric Card: Threats */}
        <div className="rounded-2xl bg-[#0b0c13] border border-[#141824] p-5 flex flex-col justify-between h-[200px] border-amber-500/20">
          <div className="flex items-center justify-between text-xs font-mono text-amber-400">
            <span>ACTIVE ANOMALIES</span>
            <Activity className="w-4 h-4" />
          </div>
          <div className="text-5xl font-light text-white">{stats.threats}</div>
          <p className="text-xs text-gray-400">Flagged threats by forest decision boundaries</p>
        </div>

        {/* High-Level Metric Card: Quantum */}
        <div className="rounded-2xl bg-[#0b0c13] border border-[#141824] p-5 flex flex-col justify-between h-[200px] border-purple-500/20">
          <div className="flex items-center justify-between text-xs font-mono text-purple-400">
            <span>QUANTUM HNDL RISKS</span>
            <Brain className="w-4 h-4" />
          </div>
          <div className="text-5xl font-light text-white">{stats.quantum}</div>
          <p className="text-xs text-gray-400">Severe exfiltration triggers flagged on heuristic rules</p>
        </div>

      </div>

      {/* Main Stream Rows & Detail Expansion */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Threat Feed List */}
        <div className="lg:col-span-2 rounded-2xl bg-[#0b0c13] border border-[#141824] p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#141824] pb-3">
            <div>
              <h3 className="font-semibold text-white">Ingress Matrix Stream</h3>
              <p className="text-xs text-gray-400">Interactive live list of standard packets and anomalous threats</p>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search logs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-[#05060a] border border-[#141824] focus:border-purple-500 outline-none text-xs text-gray-200 pl-8 pr-3 py-1.5 rounded-lg w-48"
              />
            </div>
          </div>

          <div className="space-y-2 max-h-[420px] overflow-y-auto">
            {filtered.map(log => {
              const isSelected = selectedLog?.id === log.id;
              let rowStyle = "border-[#141824] bg-[#05060a]";
              if (log.threatType === "Quantum HNDL Threat") rowStyle = "border-purple-500/30 bg-purple-950/5";
              else if (log.isAnomaly) rowStyle = "border-amber-500/30 bg-amber-950/5";

              return (
                <div 
                  key={log.id} 
                  onClick={() => setSelectedLog(log)}
                  className={`p-3 rounded-xl border ${rowStyle} cursor-pointer hover:border-gray-500/30 transition`}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-bold text-white">{log.id}</span>
                        <span className="text-[10px] text-gray-500 font-mono">@{log.username}</span>
                      </div>
                      <p className="text-[11px] text-gray-400 font-mono mt-0.5">{log.sourceIp} &bull; {log.location}</p>
                    </div>
                    <div className="text-right text-xs font-mono">
                      <span className="text-gray-400 block text-[9px]">ANOMALY CONFIDENCE</span>
                      <span className={log.isAnomaly ? "text-rose-400 font-bold" : "text-emerald-400"}>
                        {log.anomalyScore ?? "—"}
                      </span>
                    </div>
                  </div>
                  {isSelected && log.explanation && (
                    <div className="mt-2.5 pt-2.5 border-t border-[#141824]/50 text-xs text-gray-300 bg-black/20 p-2 rounded leading-relaxed">
                      <strong>Explainable AI Context:</strong> {log.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Insight Sidebar */}
        <div className="rounded-2xl bg-[#0b0c13] border border-[#141824] p-5 flex flex-col justify-between h-full">
          <div>
            <span className="text-xs font-mono text-purple-400 uppercase tracking-wider block mb-2">Cognitive Hub</span>
            <h3 className="font-semibold text-white mb-2">Threat Mitigation Vector</h3>
            
            {selectedLog && selectedLog.isAnomaly ? (
              <div className="space-y-4">
                <div className="p-3 bg-rose-500/5 border border-rose-500/20 rounded-xl">
                  <span className="text-[10px] font-mono text-rose-400 font-bold">CRITICAL SIGNAL DETECTED</span>
                  <p className="text-xs text-gray-300 mt-1">Heuristics identified extreme out-of-boundary correlations. Response sequence required.</p>
                </div>
                <div>
                  <span className="text-[10px] font-mono text-gray-400 uppercase block mb-1">XAI Reason String:</span>
                  <p className="text-xs text-gray-300 bg-[#05060a] border border-[#141824] p-3 rounded-lg leading-relaxed">
                    {selectedLog.explanation}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-xs text-gray-500 border border-dashed border-[#141824]/50 rounded-xl">
                Select any flagged threat vector row in the stream to review explainable security reasoning and automated remediation scripts.
              </div>
            )}
          </div>
          
          <div className="text-[10px] font-mono text-gray-500 border-t border-[#141824] pt-4">
            Synapse.AI &bull; FastAPI Pipeline Secure
          </div>
        </div>

      </div>

    </div>
  );
}
