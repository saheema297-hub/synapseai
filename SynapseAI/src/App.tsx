import React, { useState, useEffect } from "react";
import { 
  Activity, 
  ShieldAlert, 
  Brain, 
  Zap, 
  Play, 
  CheckCircle2, 
  Lock, 
  Unlock, 
  Globe, 
  Database, 
  AlertTriangle, 
  TrendingUp, 
  Search, 
  RefreshCw, 
  Terminal, 
  User, 
  ArrowRight,
  Sparkles,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { DataPoint, AnalysisResponse } from "./types.ts";

export default function App() {
  const [logs, setLogs] = useState<DataPoint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [stats, setStats] = useState({
    totalEvents: 0,
    activeThreats: 0,
    quantumRisks: 0,
  });
  
  const [selectedLog, setSelectedLog] = useState<DataPoint | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [threatFilter, setThreatFilter] = useState<'all' | 'quantum' | 'financial' | 'cyber' | 'none'>('all');
  
  // Interactive console terminal logs for feedback
  const [terminalLogs, setTerminalLogs] = useState<string[]>([
    "Initializing Cognitive Threat Intelligence Engine...",
    "Telemetry bridge active on Port 3000.",
    "Awaiting system analysis trigger."
  ]);

  const addTerminalLog = (msg: string) => {
    setTerminalLogs(prev => [...prev.slice(-4), `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  // Fetch initial raw synthetic logs
  const fetchLogs = async () => {
    setLoading(true);
    addTerminalLog("Fetching standard synthetic cyber/transaction log stream...");
    try {
      const response = await fetch("/api/generate-data");
      const result = await response.json();
      if (result.success) {
        setLogs(result.data);
        setStats({
          totalEvents: result.count,
          activeThreats: 0,
          quantumRisks: 0,
        });
        setSelectedLog(null);
        addTerminalLog(`Successfully loaded ${result.count} raw events. Ready for AI correlation.`);
      }
    } catch (err: any) {
      addTerminalLog(`Error: Failed to fetch raw log data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Run model-driven analysis and generate explainable AI responses
  const triggerAnalysis = async () => {
    setAnalyzing(true);
    addTerminalLog("Invoking multi-dimensional Isolation Forest model...");
    addTerminalLog("Training tree ensemble with 100 decision estimators...");
    
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      const result: AnalysisResponse = await response.json();
      if (result.success) {
        setLogs(result.data);
        setStats({
          totalEvents: result.eventsAnalyzed,
          activeThreats: result.anomaliesDetected,
          quantumRisks: result.quantumRisksDetected,
        });
        
        // Auto-select the highest priority threat
        const highestPriority = result.data.find(d => d.threatType === "Quantum HNDL Threat") 
          || result.data.find(d => d.isAnomaly);
        if (highestPriority) {
          setSelectedLog(highestPriority);
        }

        addTerminalLog("Isolation Forest fit complete. Estimators generated.");
        addTerminalLog("Applying rule-based heuristics for Harvest-Now-Decrypt-Later (HNDL).");
        addTerminalLog("Correlating flagged vectors with Gemini LLM for Explainable AI (XAI) extraction...");
        addTerminalLog(`Analysis finalized: ${result.anomaliesDetected} threats flagged, ${result.quantumRisksDetected} Quantum Risks detected.`);
      }
    } catch (err: any) {
      addTerminalLog(`Error: Analysis pipe failed: ${err.message}`);
    } finally {
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    // Initial fetch and auto-trigger of analysis so the dashboard is loaded with rich data on start!
    const init = async () => {
      await fetchLogs();
      // Auto run analysis right after fetch for a polished immediate dashboard experience
      setTimeout(() => {
        triggerAnalysis();
      }, 800);
    };
    init();
  }, []);

  // Filtered data based on search and selected threat filters
  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.sourceIp.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter = 
      threatFilter === 'all' ? true :
      threatFilter === 'quantum' ? log.threatType === 'Quantum HNDL Threat' :
      threatFilter === 'financial' ? log.threatType === 'Transaction Anomaly' :
      threatFilter === 'cyber' ? log.threatType === 'Standard Cyber Threat' :
      threatFilter === 'none' ? !log.isAnomaly : true;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-[#07080d] text-gray-100 flex flex-col selection:bg-purple-500/30 selection:text-purple-200" id="main-container">
      
      {/* HEADER SECTION */}
      <header className="border-b border-[#141824] bg-[#090a0f]/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between" id="dashboard-header">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-500 p-[1px] shadow-lg shadow-purple-500/10">
            <div className="w-full h-full bg-[#090a0f] rounded-xl flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-purple-400 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-display font-semibold text-lg tracking-tight bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
                SYNAPSE.AI
              </h1>
              <span className="text-[10px] bg-purple-500/10 text-purple-400 font-mono border border-purple-500/20 px-1.5 py-0.5 rounded-full uppercase tracking-wider font-bold">
                PROTOTYPE v2.4
              </span>
            </div>
            <p className="text-xs text-gray-400 font-sans">Cybersecurity & Financial Transaction Correlation Engine</p>
          </div>
        </div>

        {/* TOP STATUS AND CONTROLS */}
        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#11131c] border border-[#1d2235] text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-gray-400">ENGINE STATUS:</span>
            <span className="text-emerald-400 font-bold">ACTIVE</span>
          </div>

          <button
            onClick={fetchLogs}
            disabled={loading || analyzing}
            className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-[#11131c] border border-[#1d2235] hover:bg-[#1c1e2d] transition-colors text-xs text-gray-300 disabled:opacity-50"
            title="Generate a fresh dataset of 50 logs"
            id="regen-data-btn"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-blue-400" : ""}`} />
            <span className="hidden md:inline">Regenerate Stream</span>
          </button>

          <button
            onClick={triggerAnalysis}
            disabled={loading || analyzing}
            className="relative overflow-hidden flex items-center space-x-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 transition-all font-medium text-xs text-white shadow-lg shadow-purple-600/20 disabled:opacity-50 font-sans"
            id="run-analysis-btn"
          >
            {analyzing ? (
              <>
                <LoaderIcon className="w-3.5 h-3.5 animate-spin" />
                <span>Processing AI Pipes...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Trigger AI Analysis</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* DASHBOARD CONTENT BODY */}
      <main className="flex-1 p-6 space-y-6 max-w-7xl w-full mx-auto" id="dashboard-main-view">
        
        {/* BANNER FOR OFFLINE / CONFIG STATE */}
        {!process.env.GEMINI_API_KEY && (
          <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 flex items-start space-x-3 text-xs text-blue-300">
            <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-semibold text-blue-200">Production API Optimization:</span>
              <p className="leading-relaxed">
                The application runs on our sandbox environment. It is fully integrated with a high-performance **TypeScript Isolation Forest ML model** and **Gemini 3.5-Flash** server-side APIs. If no custom API key is supplied, a smart, deterministic fallback analysis engine generates local XAI explanations seamlessly.
              </p>
            </div>
          </div>
        )}

        {/* BENTO GRID LAYOUT */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="bento-grid">
          
          {/* SYSTEM STATUS & ENGINE TERMINAL BENTO BOX */}
          <div className="md:col-span-1 rounded-2xl bg-[#0b0c13] border border-[#141824] p-5 flex flex-col justify-between h-[230px] relative overflow-hidden" id="status-bento">
            <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/5 blur-[80px] rounded-full pointer-events-none"></div>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-purple-400" />
                  Correlated Engine Status
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <h3 className="font-display font-semibold text-lg text-white mb-2">Isolation Forest Status</h3>
              
              {/* Micro terminal feed */}
              <div className="bg-[#040509] rounded-lg p-3 font-mono text-[11px] text-gray-300 space-y-1 border border-[#141824]/50 h-[105px] overflow-hidden">
                {terminalLogs.map((log, idx) => (
                  <div key={idx} className="truncate select-none">
                    <span className="text-purple-500 mr-1.5">&gt;</span>
                    <span className={log.includes("Error") ? "text-rose-400" : log.includes("analyzed") || log.includes("complete") ? "text-emerald-400" : "text-gray-300"}>
                      {log}
                    </span>
                  </div>
                ))}
                {analyzing && (
                  <div className="flex items-center gap-1.5 text-purple-400 animate-pulse mt-1">
                    <span className="text-purple-500 mr-1.5">&gt;</span>
                    <span>Fitting IsolationTrees...</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center justify-between text-[11px] text-gray-400 border-t border-[#141824] pt-2 font-mono">
              <span>MODEL: IsolationForest v1</span>
              <span>SAMPLES: 50 EVENT WINDOW</span>
            </div>
          </div>

          {/* HIGH-LEVEL METRIC CARDS (3 boxes combined in single visual group or individual grids) */}
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6" id="metrics-bento">
            
            {/* Metric 1: Total Events */}
            <div className="rounded-2xl bg-[#0b0c13] border border-[#141824] p-5 flex flex-col justify-between h-[230px] relative overflow-hidden group hover:border-[#1d2235] transition-all" id="total-events-card">
              <div className="absolute top-0 right-0 w-36 h-36 bg-blue-500/5 blur-[60px] rounded-full"></div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-blue-400 uppercase tracking-wider">EVENTS MONITORED</span>
                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                  <Database className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-5xl font-display font-light text-white tracking-tight leading-none mb-1">
                  {loading ? "..." : stats.totalEvents}
                </div>
                <p className="text-xs text-gray-400 leading-relaxed font-sans">
                  Active log correlation matrix streams (Port 3000 ingress)
                </p>
              </div>
              <div className="text-[10px] text-blue-400 font-mono flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                <span>100% telemetry collection rate</span>
              </div>
            </div>

            {/* Metric 2: Active Anomalies */}
            <div className={`rounded-2xl bg-[#0b0c13] border ${stats.activeThreats > 0 ? "border-amber-500/30 shadow-lg shadow-amber-500/5" : "border-[#141824]"} p-5 flex flex-col justify-between h-[230px] relative overflow-hidden group hover:border-amber-500/40 transition-all`} id="active-threats-card">
              <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/5 blur-[60px] rounded-full"></div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-amber-400 uppercase tracking-wider">ACTIVE THREATS</span>
                <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400">
                  <Activity className="w-4 h-4 animate-pulse" />
                </div>
              </div>
              <div>
                <div className="text-5xl font-display font-light text-white tracking-tight leading-none mb-1">
                  {analyzing ? "..." : stats.activeThreats}
                </div>
                <p className="text-xs text-gray-400 leading-relaxed font-sans">
                  Flagged by Isolation Forest (anomaly score &gt; 0.58)
                </p>
              </div>
              <div className="text-[10px] text-amber-400 font-mono flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                <span>Requires investigation</span>
              </div>
            </div>

            {/* Metric 3: Quantum HNDL Threats */}
            <div className={`rounded-2xl bg-[#0b0c13] border ${stats.quantumRisks > 0 ? "border-purple-500/30 shadow-lg shadow-purple-500/5" : "border-[#141824]"} p-5 flex flex-col justify-between h-[230px] relative overflow-hidden group hover:border-purple-500/40 transition-all`} id="quantum-threats-card">
              <div className="absolute top-0 right-0 w-36 h-36 bg-purple-500/5 blur-[60px] rounded-full"></div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-purple-400 uppercase tracking-wider">QUANTUM HNDL RISKS</span>
                <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
                  <Brain className="w-4 h-4" />
                </div>
              </div>
              <div>
                <div className="text-5xl font-display font-light text-white tracking-tight leading-none mb-1">
                  {analyzing ? "..." : stats.quantumRisks}
                </div>
                <p className="text-xs text-gray-400 leading-relaxed font-sans">
                  Encrypted payloads &gt; 100MB combined with geographic anomaly
                </p>
              </div>
              <div className="text-[10px] text-purple-400 font-mono flex items-center gap-1">
                <Lock className="w-3 h-3 text-purple-400 animate-pulse" />
                <span>Harvest-Now-Decrypt-Later Threat</span>
              </div>
            </div>

          </div>

        </div>

        {/* INTERACTIVE DATA VISUALIZER (Scatter boundary plot) */}
        <div className="rounded-2xl bg-[#0b0c13] border border-[#141824] p-6 relative overflow-hidden" id="visualizer-bento">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 blur-[120px] rounded-full pointer-events-none"></div>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
            <div>
              <span className="text-xs font-mono text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-blue-400" />
                Correlation Map
              </span>
              <h3 className="font-display font-semibold text-lg text-white">Multi-Dimensional Boundary Projection</h3>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                Visualizing anomaly isolation clusters: Payload Size (MB) vs typical IP Distance (km)
              </p>
            </div>
            
            {/* Visualizer Legend */}
            <div className="flex items-center space-x-4 mt-3 md:mt-0 text-[11px] font-mono">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></span>
                <span className="text-gray-300">Safe/Normal</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/90 animate-pulse"></span>
                <span className="text-gray-300">Standard Cyber / Financial</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500/90 ring-4 ring-purple-500/20 animate-pulse"></span>
                <span className="text-gray-300">Quantum HNDL (Harvest-Now-Decrypt-Later)</span>
              </div>
            </div>
          </div>

          {/* Interactive Plot */}
          <div className="bg-[#05060a] border border-[#141824]/60 rounded-xl p-4 flex flex-col md:flex-row items-stretch gap-6 h-[340px]" id="scatter-chart-wrapper">
            <div className="flex-1 relative h-full bg-[#05060a] select-none">
              {/* SVG Plot */}
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                {/* Grid Lines */}
                <line x1="0" y1="20" x2="100" y2="20" stroke="#131722" strokeWidth="0.3" strokeDasharray="1,1" />
                <line x1="0" y1="40" x2="100" y2="40" stroke="#131722" strokeWidth="0.3" strokeDasharray="1,1" />
                <line x1="0" y1="60" x2="100" y2="60" stroke="#131722" strokeWidth="0.3" strokeDasharray="1,1" />
                <line x1="0" y1="80" x2="100" y2="80" stroke="#131722" strokeWidth="0.3" strokeDasharray="1,1" />
                
                <line x1="20" y1="0" x2="20" y2="100" stroke="#131722" strokeWidth="0.3" strokeDasharray="1,1" />
                <line x1="40" y1="0" x2="40" y2="100" stroke="#131722" strokeWidth="0.3" strokeDasharray="1,1" />
                <line x1="60" y1="0" x2="60" y2="100" stroke="#131722" strokeWidth="0.3" strokeDasharray="1,1" />
                <line x1="80" y1="0" x2="80" y2="100" stroke="#131722" strokeWidth="0.3" strokeDasharray="1,1" />

                {/* Plot points */}
                {logs.map((log) => {
                  // Map IP distance to X (0 to 12000 km -> 5% to 95%)
                  const cx = 5 + (log.ipDistance / 12000) * 90;
                  // Map payload size to Y (0 to 500 MB -> 95% to 5%)
                  const cy = 95 - (log.payloadSize / 500) * 90;

                  // Determine colors based on threat level
                  let color = "fill-emerald-500/50 stroke-emerald-400/80";
                  let isDangerous = false;
                  let ringColor = "";

                  if (log.threatType === "Quantum HNDL Threat") {
                    color = "fill-purple-500 stroke-purple-300";
                    isDangerous = true;
                    ringColor = "stroke-purple-500/40";
                  } else if (log.isAnomaly) {
                    color = "fill-amber-500 stroke-amber-300";
                    isDangerous = true;
                    ringColor = "stroke-amber-500/40";
                  }

                  const isSelected = selectedLog?.id === log.id;

                  return (
                    <g key={log.id} className="cursor-pointer" onClick={() => setSelectedLog(log)}>
                      {/* Pulse Ring for dangerous items */}
                      {isDangerous && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isSelected ? 4 : 2}
                          className={`${ringColor} fill-none animate-ping`}
                          strokeWidth="0.5"
                        />
                      )}
                      
                      {/* Interactive Point */}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isSelected ? 2.2 : 1.3}
                        className={`${color} transition-all duration-300 hover:r-3`}
                        strokeWidth={isSelected ? "1" : "0.3"}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Axis Label Helpers overlay */}
              <div className="absolute bottom-2 left-2 text-[9px] font-mono text-gray-500">
                IP DISTANCE (0 km)
              </div>
              <div className="absolute bottom-2 right-2 text-[9px] font-mono text-gray-500">
                IP DISTANCE (12,000 km)
              </div>
              <div className="absolute top-2 left-2 text-[9px] font-mono text-gray-500 rotate-90 origin-left translate-x-2">
                PAYLOAD (500 MB)
              </div>
              
              {/* Floating notification when chart is empty */}
              {logs.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#05060a]/90">
                  <div className="text-center space-y-2">
                    <Activity className="w-8 h-8 text-gray-600 mx-auto animate-pulse" />
                    <p className="text-xs text-gray-400 font-sans">No streams mapped. Click Trigger AI Analysis.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Quick point inspector info on the right */}
            <div className="w-full md:w-64 border-t md:border-t-0 md:border-l border-[#141824] pt-4 md:pt-0 md:pl-4 flex flex-col justify-between" id="scatter-chart-sidebar">
              <div>
                <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block mb-2">
                  POINT INSPECTOR
                </span>
                
                {selectedLog ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-gray-300 font-bold">{selectedLog.id}</span>
                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full uppercase border ${
                        selectedLog.threatType === "Quantum HNDL Threat" ? "bg-purple-500/10 text-purple-400 border-purple-500/30" :
                        selectedLog.isAnomaly ? "bg-amber-500/10 text-amber-400 border-amber-500/30" :
                        "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                      }`}>
                        {selectedLog.threatType || "Safe Event"}
                      </span>
                    </div>

                    <div className="space-y-1 bg-[#090a0f] p-2.5 rounded-lg border border-[#141824] text-[11px] font-mono">
                      <div className="flex justify-between">
                        <span className="text-gray-500">User:</span>
                        <span className="text-gray-200">{selectedLog.username}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Location:</span>
                        <span className="text-gray-200 truncate max-w-[130px]">{selectedLog.location}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">IP Distance:</span>
                        <span className="text-gray-200">{selectedLog.ipDistance} km</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Payload:</span>
                        <span className="text-gray-200">{selectedLog.payloadSize} MB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Amount:</span>
                        <span className="text-gray-200">${selectedLog.amount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Score:</span>
                        <span className="text-indigo-400 font-bold">{selectedLog.anomalyScore ?? "N/A"}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-40 flex items-center justify-center text-center text-xs text-gray-500 border border-dashed border-[#141824]/50 rounded-lg p-3">
                    <div>
                      <Info className="w-5 h-5 mx-auto mb-1 text-gray-600" />
                      Select any coordinate vector in the map to run localized analytics.
                    </div>
                  </div>
                )}
              </div>
              
              <div className="text-[10px] text-gray-500 pt-4 leading-relaxed">
                *Clustered anomalies near top right signify extreme geographic jumps coupled with bulk payload exfiltration.
              </div>
            </div>
          </div>

        </div>

        {/* BOTTOM SECTION: FEED LIST & THREAT EXPLANATIONS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-feed-row">
          
          {/* CORE THREAT FEED & FILTERS (2 cols width on large screens) */}
          <div className="lg:col-span-2 rounded-2xl bg-[#0b0c13] border border-[#141824] p-5 flex flex-col" id="feed-panel-bento">
            
            {/* Header, Search & Filter Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#141824] pb-4 mb-4">
              <div>
                <h3 className="font-display font-semibold text-base text-white">Event Log Matrix</h3>
                <p className="text-xs text-gray-400 font-sans">Correlated system stream & Isolation boundary outputs</p>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter by IP, User, Location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-[#05060a] border border-[#141824] focus:border-purple-500 outline-none text-xs text-gray-200 pl-8 pr-3 py-1.5 rounded-lg w-full sm:w-56 font-sans"
                />
              </div>
            </div>

            {/* Quick Threat Filter Tabs */}
            <div className="flex items-center overflow-x-auto space-x-2 pb-3 mb-3 border-b border-[#141824]/50 text-xs font-mono scrollbar-none" id="feed-filters">
              <button
                onClick={() => setThreatFilter('all')}
                className={`px-3 py-1 rounded-md transition-colors ${threatFilter === 'all' ? "bg-purple-600 text-white font-bold" : "bg-[#11131c] text-gray-400 hover:text-white hover:bg-[#1a1e2f]"}`}
              >
                ALL EVENTS ({logs.length})
              </button>
              <button
                onClick={() => setThreatFilter('quantum')}
                className={`px-3 py-1 rounded-md flex items-center gap-1 transition-colors ${threatFilter === 'quantum' ? "bg-purple-500/20 text-purple-400 border border-purple-500/40 font-bold" : "bg-[#11131c] text-purple-400/80 hover:text-purple-300 hover:bg-purple-950/10"}`}
              >
                <Lock className="w-3 h-3" />
                QUANTUM RISKS ({logs.filter(d => d.threatType === 'Quantum HNDL Threat').length})
              </button>
              <button
                onClick={() => setThreatFilter('financial')}
                className={`px-3 py-1 rounded-md flex items-center gap-1 transition-colors ${threatFilter === 'financial' ? "bg-amber-500/20 text-amber-400 border border-amber-500/40 font-bold" : "bg-[#11131c] text-amber-400/80 hover:text-amber-300 hover:bg-amber-950/10"}`}
              >
                <TrendingUp className="w-3 h-3" />
                FINANCIAL ({logs.filter(d => d.threatType === 'Transaction Anomaly').length})
              </button>
              <button
                onClick={() => setThreatFilter('cyber')}
                className={`px-3 py-1 rounded-md flex items-center gap-1 transition-colors ${threatFilter === 'cyber' ? "bg-blue-500/20 text-blue-400 border border-blue-500/40 font-bold" : "bg-[#11131c] text-blue-400/80 hover:text-blue-300 hover:bg-blue-950/10"}`}
              >
                <Activity className="w-3 h-3" />
                CYBER THREATS ({logs.filter(d => d.threatType === 'Standard Cyber Threat').length})
              </button>
              <button
                onClick={() => setThreatFilter('none')}
                className={`px-3 py-1 rounded-md transition-colors ${threatFilter === 'none' ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold" : "bg-[#11131c] text-emerald-400/80 hover:text-emerald-300 hover:bg-emerald-950/10"}`}
              >
                NORMAL ({logs.filter(d => !d.isAnomaly).length})
              </button>
            </div>

            {/* Logs Table-List */}
            <div className="overflow-y-auto max-h-[400px] space-y-2 pr-1" id="feed-logs-list">
              <AnimatePresence initial={false}>
                {filteredLogs.length > 0 ? (
                  filteredLogs.map((log) => {
                    const isSelected = selectedLog?.id === log.id;
                    const hasExplanation = !!log.explanation;
                    
                    let cardBorder = "border-[#141824]";
                    let cardBg = "bg-[#05060a]";
                    let statusLabel = "Normal";
                    let labelColor = "text-emerald-400";
                    let glowDot = "bg-emerald-500";

                    if (log.threatType === "Quantum HNDL Threat") {
                      cardBorder = isSelected ? "border-purple-500" : "border-purple-500/30";
                      cardBg = isSelected ? "bg-purple-950/20" : "bg-[#0b0c13]";
                      statusLabel = "Quantum HNDL";
                      labelColor = "text-purple-400";
                      glowDot = "bg-purple-500";
                    } else if (log.threatType === "Transaction Anomaly") {
                      cardBorder = isSelected ? "border-amber-500" : "border-amber-500/30";
                      cardBg = isSelected ? "bg-amber-950/20" : "bg-[#0b0c13]";
                      statusLabel = "Financial Fraud";
                      labelColor = "text-amber-400";
                      glowDot = "bg-amber-400";
                    } else if (log.threatType === "Standard Cyber Threat") {
                      cardBorder = isSelected ? "border-blue-500" : "border-blue-500/30";
                      cardBg = isSelected ? "bg-blue-950/15" : "bg-[#0b0c13]";
                      statusLabel = "Cyber Anomaly";
                      labelColor = "text-blue-400";
                      glowDot = "bg-blue-500";
                    }

                    return (
                      <motion.div
                        key={log.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className={`p-3.5 rounded-xl border ${cardBorder} ${cardBg} cursor-pointer hover:border-gray-500/30 transition-all`}
                        onClick={() => setSelectedLog(log)}
                        id={`log-row-${log.id}`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center space-x-3">
                            <span className={`w-2.5 h-2.5 rounded-full ${glowDot} ${log.isAnomaly ? "animate-pulse" : ""}`}></span>
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="font-mono text-xs font-bold text-white">{log.id}</span>
                                <span className="text-[10px] text-gray-500 font-mono">@{log.username}</span>
                                {log.encrypted && (
                                  <Lock className="w-3 h-3 text-purple-400" title="Payload Encrypted" />
                                )}
                              </div>
                              <p className="text-[11px] text-gray-400 font-mono mt-0.5">
                                {log.sourceIp} &bull; {log.location}
                              </p>
                            </div>
                          </div>
                          
                          {/* Metrics preview */}
                          <div className="flex items-center space-x-4 text-[11px] font-mono shrink-0">
                            <div>
                              <span className="text-gray-500 block text-[9px]">PAYLOAD</span>
                              <span className="text-gray-300 font-semibold">{log.payloadSize} MB</span>
                            </div>
                            <div>
                              <span className="text-gray-500 block text-[9px]">DIST</span>
                              <span className="text-gray-300 font-semibold">{log.ipDistance} km</span>
                            </div>
                            <div>
                              <span className="text-gray-500 block text-[9px]">AMOUNT</span>
                              <span className="text-gray-300 font-semibold">${log.amount}</span>
                            </div>
                            <div className="text-right">
                              <span className="text-gray-500 block text-[9px]">ANOMALY SCORE</span>
                              <span className={`font-bold ${log.isAnomaly ? "text-rose-400" : "text-emerald-400"}`}>
                                {log.anomalyScore !== undefined ? log.anomalyScore.toFixed(3) : "—"}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* EXPLAINABLE AI EXPANSION ROW */}
                        {isSelected && hasExplanation && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="mt-3 pt-3 border-t border-[#141824]/50 text-xs"
                          >
                            <div className="p-3 bg-purple-500/5 rounded-lg border border-purple-500/10 space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="font-mono text-[10px] text-purple-400 font-bold flex items-center gap-1">
                                  <Sparkles className="w-3 h-3 text-purple-400" />
                                  EXPLAINABLE AI COGNITIVE LOG
                                </span>
                                <span className="text-[9px] text-gray-500 font-mono">MODEL: gemini-3.5-flash</span>
                              </div>
                              <p className="text-gray-300 leading-relaxed font-sans">{log.explanation}</p>
                            </div>
                          </motion.div>
                        )}
                      </motion.div>
                    );
                  })
                ) : (
                  <div className="py-12 text-center text-xs text-gray-500 border border-dashed border-[#141824]/40 rounded-xl">
                    <AlertTriangle className="w-8 h-8 text-gray-600 mx-auto mb-2 animate-bounce" />
                    No correlated threat streams match the search filters.
                  </div>
                )}
              </AnimatePresence>
            </div>

          </div>

          {/* AI REASONING INSPECTOR (1 col width on large screens) */}
          <div className="rounded-2xl bg-[#0b0c13] border border-[#141824] p-5 flex flex-col justify-between" id="ai-insights-panel">
            <div>
              <span className="text-xs font-mono text-purple-400 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Brain className="w-3.5 h-3.5" />
                Explainable AI Hub
              </span>
              <h3 className="font-display font-semibold text-lg text-white mb-2">Threat Vector Synthesis</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-sans mb-4">
                Our model bridges cybersecurity events (geography jumps & payload transfers) directly with transactional audits to stop Harvest-Now-Decrypt-Later (HNDL) exfiltration.
              </p>

              {/* Focus on the selected anomaly */}
              {selectedLog && selectedLog.isAnomaly ? (
                <div className="space-y-4">
                  <div className="p-3 bg-rose-500/5 border border-rose-500/20 rounded-xl space-y-2">
                    <div className="flex items-center space-x-2 text-xs font-bold text-rose-400 font-mono">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>CRITICAL ANOMALY ALERT</span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed font-sans">
                      Device registered a multi-modal telemetry deviation. Ensembles identified correlation patterns with <span className="font-mono text-purple-400 font-bold">{selectedLog.anomalyScore}</span> confidence score.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">
                      AI EXPLANATION & SUGGESTED MITIGATION
                    </span>
                    {selectedLog.explanation ? (
                      <div className="p-4 bg-[#05060a] rounded-xl border border-[#141824] space-y-3">
                        <p className="text-xs text-gray-300 leading-relaxed font-sans">
                          {selectedLog.explanation}
                        </p>
                        <div className="pt-2 border-t border-[#141824] flex items-center justify-between text-[10px] font-mono text-gray-400">
                          <span>RISK PROFILE: HIGH</span>
                          <span className="text-purple-400">GEMINI ENGINE ON</span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 bg-[#05060a] rounded-xl border border-dashed border-[#141824] text-center py-6 text-xs text-gray-500">
                        <LoaderIcon className="w-4 h-4 animate-spin mx-auto mb-2 text-purple-400" />
                        Awaiting Gemini API explanation compilation. Trigger AI Analysis to query model.
                      </div>
                    )}
                  </div>
                </div>
              ) : selectedLog ? (
                <div className="py-12 text-center text-xs text-gray-500 border border-dashed border-[#141824]/40 rounded-xl p-4">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                  <span className="font-bold text-gray-300 block mb-1">Vector is Secure</span>
                  Selected event {selectedLog.id} falls below safety bounds. No anomalous correlation found.
                </div>
              ) : (
                <div className="py-12 text-center text-xs text-gray-500 border border-dashed border-[#141824]/40 rounded-xl p-4">
                  <Activity className="w-8 h-8 text-gray-600 mx-auto mb-2 animate-pulse" />
                  Select a threat log row in the event matrix to inspect cognitive AI reasons.
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-[#141824] text-[11px] font-mono text-gray-500 flex items-center justify-between">
              <span>XAI PLATFORM v2.4</span>
              <span className="flex items-center gap-1 text-purple-400">
                <Sparkles className="w-3 h-3 text-purple-400" />
                Google Gemini Integrated
              </span>
            </div>
          </div>

        </div>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#141824] bg-[#090a0f] px-6 py-4 mt-12 text-center text-xs text-gray-500 font-mono">
        <p>&copy; 2026 Synapse Security & Transaction Correlation Engine. Optimized for AI Studio Container Preview.</p>
      </footer>
    </div>
  );
}

// Inline Spinner component
function LoaderIcon({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );
}
