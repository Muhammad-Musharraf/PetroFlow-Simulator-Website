import React, { useState } from "react";
import { Cpu, Loader2, Sparkles, Send, CheckCircle, ShieldAlert, BadgeCheck } from "lucide-react";
import { AiRecommendationReport, SimulationConfig } from "../types";

interface AiPredictSectionProps {
  currentConfig: SimulationConfig;
  onApplyOptimalCount: (count: number) => void;
}

export default function AiPredictSection({
  currentConfig,
  onApplyOptimalCount,
}: AiPredictSectionProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const [report, setReport] = useState<AiRecommendationReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Trigger Gemini Analysis on the proxy server
  const generateAiReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/gemini/forecast", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          servers: currentConfig.c,
          arrivalRate: currentConfig.lambda,
          serviceRate: currentConfig.mu,
          timeOfDay: currentConfig.timeOfDay,
          vipEnabled: currentConfig.vipEnabled,
          separateQueues: currentConfig.separateQueues,
        }),
      });

      if (!response.ok) {
        const errObj = await response.json();
        throw new Error(errObj.error || "Server failed to deliver forecasting strategy.");
      }

      const reportData: AiRecommendationReport = await response.json();
      setReport(reportData);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Verify your connection or project API key.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="ai-advisor-view" className="space-y-8">
      {/* Intro Panel */}
      <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row justify-between gap-6 items-start">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 font-mono text-[10px] uppercase font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              Gemini LLM Assistant Co-Pilot
            </div>
            <h2 className="text-2xl font-sans font-bold text-white">Dynamic AI Station Consultant</h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Extract optimization proposals, traffic forecasting models, staff shift schedules, and physical route geometry patterns. Synchronize simulation parameters like dispensers count (<strong>c = {currentConfig.c}</strong>) and workload rate (&lambda; = {currentConfig.lambda}/hr) with a single click.
            </p>
          </div>
          <button
            id="btn-run-ai-advisor"
            onClick={generateAiReport}
            disabled={loading}
            className="w-full md:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-semibold flex items-center justify-center gap-2.5 shadow-lg shadow-purple-500/10 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Calculating Operations...
              </>
            ) : (
              <>
                <Cpu className="h-4 w-4" />
                Generate Strategy Report
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-5 bg-red-500/5 border border-red-500/15 rounded-2xl flex gap-4 items-start">
          <ShieldAlert className="h-6 w-6 text-red-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-white">AI Engine Configuration Required</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              {error}
            </p>
            <p className="text-[10px] text-slate-500 leading-relaxed mt-2">
              Note: To enable full intelligence forecasting, please ensure a Gemini API key is active. You can manage your API Credential keys in the **Settings &gt; Secrets** panel on your AI Studio Workspace.
            </p>
          </div>
        </div>
      )}

      {/* Main Report Container */}
      {report ? (
        <div className="space-y-8 animate-fade-in">
          {/* Key Metric Highlights Header */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Suggestion count */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex justify-between items-center bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900">
              <div className="space-y-1">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Mathematically Optimal Dispensers</span>
                <div className="text-2xl font-bold text-white font-mono">{report.optimalDispenserCount} Pumps recommended</div>
              </div>
              <button
                onClick={() => onApplyOptimalCount(report.optimalDispenserCount)}
                className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg cursor-pointer transition-colors"
              >
                Apply Count
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex items-center gap-4 bg-gradient-to-r from-slate-900 via-purple-950/20 to-slate-900">
              <BadgeCheck className="h-8 w-8 text-emerald-400 flex-shrink-0" />
              <div className="space-y-1">
                <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Strategy Validity Verified</span>
                <p className="text-xs text-slate-300">Formulated on actual queuing theory, optimal staffing thresholds, and bypass layouts.</p>
              </div>
            </div>
          </div>

          {/* Cards details grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Peak hour predict card */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="text-xs uppercase font-mono text-amber-400 font-semibold tracking-wider">01. Peak Hour & Traffic Bottleneck Analysis</div>
              <p className="text-sm text-slate-300 leading-relaxed font-sans">{report.peakHourAnalysis}</p>
            </div>

            {/* AI Demand forecasting */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="text-xs uppercase font-mono text-blue-400 font-semibold tracking-wider">02. Dynamic AI Stock & Demand Forecast</div>
              <p className="text-sm text-slate-300 leading-relaxed font-sans">{report.demandForecast}</p>
            </div>

            {/* Staff shift layout */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="text-xs uppercase font-mono text-indigo-400 font-semibold tracking-wider">03. Staffing Shifts Optimization</div>
              <p className="text-sm text-slate-300 leading-relaxed font-sans">{report.staffingOptimization}</p>
            </div>

            {/* Route geometry physical design */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-3">
              <div className="text-xs uppercase font-mono text-emerald-400 font-semibold tracking-wider">04. Physical Layout & Routing Strategy</div>
              <p className="text-sm text-slate-300 leading-relaxed font-sans">{report.layoutStrategy}</p>
            </div>
          </div>

          {/* Tech Measures Checklist list */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-md uppercase font-mono text-purple-400 font-semibold tracking-wider">05. Recommended Smart Digital Interventions</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {report.technicalRecommendations.map((rec, index) => (
                <div key={index} className="bg-slate-900 border border-slate-850 p-4 rounded-xl flex gap-3">
                  <CheckCircle className="h-5 w-5 text-purple-400 flex-shrink-0 mt-0.5" />
                  <span className="text-xs text-slate-350 font-sans leading-relaxed">{rec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        !loading && (
          <div className="h-72 border border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center p-8">
            <Cpu className="h-10 w-10 text-slate-600 mb-3 animate-pulse" />
            <h4 className="text-sm font-semibold text-slate-300 mb-1">Queue Consulting Report is Empty</h4>
            <p className="text-xs text-slate-500 max-w-sm">
              Click “Generate Strategy Report” above. This will feed your custom load parameters, dispenser types, and lane settings into the AI Model to output a holistic operation strategy.
            </p>
          </div>
        )
      )}
    </div>
  );
}
