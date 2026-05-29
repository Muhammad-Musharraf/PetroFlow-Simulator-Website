import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Play,
  Pause,
  RotateCcw,
  Gauge,
  UserCheck,
  Fuel,
  Car,
  Truck,
  Bike,
  ShieldAlert,
  Sliders,
  Sparkles,
  DollarSign,
  Cloud,
  Database,
  Upload,
  FileDown,
  FileText
} from "lucide-react";
import { Vehicle, Dispenser, TimeOfDay, SimulationConfig, QueueSystemMetrics } from "../types";
import { generatePdfReport } from "../utils/pdfGenerator";

interface SimulationSectionProps {
  config: SimulationConfig;
  onChangeConfig: (updates: Partial<SimulationConfig>) => void;
  metrics: QueueSystemMetrics;
  runState: "idle" | "running" | "paused";
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  queuedVehicles: Vehicle[];
  dispensers: Dispenser[];
  timePresets: Record<TimeOfDay, number>;
  
  // Firebase sync properties
  firebaseConfigs: { id: string; name: string; data: SimulationConfig }[];
  onSaveConfig: (name: string) => Promise<void>;
  onSaveReport: () => Promise<void>;
  isFirebaseSaving: boolean;
  firebaseError: string | null;
}

export default function SimulationSection({
  config,
  onChangeConfig,
  metrics,
  runState,
  onStart,
  onPause,
  onReset,
  queuedVehicles,
  dispensers,
  timePresets,
  
  firebaseConfigs,
  onSaveConfig,
  onSaveReport,
  isFirebaseSaving,
  firebaseError,
}: SimulationSectionProps) {
  const [presetName, setPresetName] = useState("");
  const [saveSuccessMsg, setSaveSuccessMsg] = useState("");
  const [reportSuccessMsg, setReportSuccessMsg] = useState("");

  const handleSaveConfig = async () => {
    if (!presetName.trim()) return;
    setSaveSuccessMsg("");
    try {
      await onSaveConfig(presetName.trim());
      setPresetName("");
      setSaveSuccessMsg("Setup synced to Firebase successfully!");
      setTimeout(() => setSaveSuccessMsg(""), 4000);
    } catch (e) {}
  };

  const handlePublishReport = async () => {
    setReportSuccessMsg("");
    try {
      await onSaveReport();
      setReportSuccessMsg("Simulation run published to Firebase!");
      setTimeout(() => setReportSuccessMsg(""), 4000);
    } catch (e) {}
  };

  const handleDownloadPdf = () => {
    try {
      generatePdfReport(config, metrics, dispensers);
    } catch (err) {
      console.error("Failed to generate and download PDF report:", err);
    }
  };

  // Helpers
  const formatCurrency = (val: number) => `$${val.toFixed(2)}`;

  return (
    <div id="simulation-view" className="grid grid-cols-1 xl:grid-cols-3 gap-8">
      {/* LEFT COLUMN: Controls & Configurations */}
      <div className="space-y-6 xl:col-span-1">
        {/* Playback Control Bar */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-xs uppercase font-mono text-slate-400 font-semibold tracking-wider">Simulation Controls</h3>
          
          <div className="flex gap-2">
            {runState !== "running" ? (
              <button
                id="btn-play-sim"
                onClick={onStart}
                className="flex-1 py-3 px-4 rounded-xl font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-emerald-500 hover:from-emerald-350 hover:to-emerald-450 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98 shadow-md shadow-emerald-500/10"
              >
                <Play className="h-4 w-4 fill-slate-950 stroke-none" />
                Start Sim
              </button>
            ) : (
              <button
                id="btn-pause-sim"
                onClick={onPause}
                className="flex-1 py-3 px-4 rounded-xl font-bold text-white bg-amber-500 hover:bg-amber-400 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
              >
                <Pause className="h-4 w-4 fill-white" />
                Pause
              </button>
            )}

            <button
              id="btn-reset-sim"
              onClick={onReset}
              className="py-3 px-4 rounded-xl font-bold text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-800 flex items-center justify-center gap-2 cursor-pointer transition-all hover:border-slate-700"
              title="Reset metrics & vehicles queue"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>

          {/* Speed settings */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">Simulation Velocity:</span>
              <span className="text-emerald-400 font-bold">{config.speed}x speed</span>
            </div>
            <div className="flex gap-1">
              {[1, 2, 5, 10].map((s) => (
                <button
                  key={s}
                  onClick={() => onChangeConfig({ speed: s })}
                  className={`flex-1 py-1 px-2.5 rounded text-xs font-mono border transition-all cursor-pointer ${
                    config.speed === s
                      ? "bg-slate-850 text-emerald-400 border-emerald-500/40"
                      : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Firebase Live Cloud Database Sync Controls Card */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 justify-between">
            <div className="flex items-center gap-2">
              <Cloud className="h-4 w-4 text-blue-400" />
              <h3 className="text-xs uppercase font-mono text-slate-400 font-semibold tracking-wider">Cloud Operations & Reporting</h3>
            </div>
            <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2 py-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[8px] font-mono font-bold text-emerald-400 uppercase tracking-wider">Live Autosave</span>
            </div>
          </div>

          {/* Quick Informational Banner about live direct auto-save of inputs */}
          <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-300 font-semibold">
              <Database className="h-3 w-3 text-blue-400" />
              Direct Input Persistence Active
            </div>
            <p className="text-[9.5px] text-slate-500 leading-relaxed font-sans">
              All live slider parameter modifications are directly stream-saved into your Cloud Firebase database. Reloading this tab restores your last inputs automatically.
            </p>
          </div>

          {/* Sub-block 1: Save active engine parameters */}
          <div className="space-y-2 border-t border-slate-900/100 pt-3">
            <label className="text-[11px] font-mono text-slate-400 block uppercase">Name & Save Active Setup Preset</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Afternoon Peak Rush"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-800 focus:border-blue-500 focus:ring-0 text-xs rounded-xl px-3 py-2 text-white outline-none"
              />
              <button
                type="button"
                onClick={handleSaveConfig}
                disabled={isFirebaseSaving || !presetName.trim()}
                className="py-2 px-3.5 bg-blue-500 hover:bg-blue-450 disabled:bg-slate-900 disabled:text-slate-600 rounded-xl text-slate-950 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1 shrink-0"
              >
                {isFirebaseSaving ? "Saving..." : "Backup Setup"}
              </button>
            </div>
            {saveSuccessMsg && (
              <span className="text-[10px] text-emerald-400 font-mono block mt-1">{saveSuccessMsg}</span>
            )}
          </div>

          {/* Sub-block 2: Save session log report */}
          <div className="border-t border-slate-900 pt-3 space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-[11px] font-mono text-slate-400 block uppercase">Publish Run To History</label>
              <span className="text-[10px] font-mono text-slate-500">{metrics.ticks} ticks simulated</span>
            </div>
            
            <button
              onClick={handlePublishReport}
              disabled={isFirebaseSaving || metrics.ticks === 0}
              className="w-full py-2 px-3.5 bg-slate-900 hover:bg-slate-850 disabled:bg-slate-950 disabled:text-slate-700 disabled:border-slate-900 border border-slate-805/100 rounded-xl text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <Upload className="h-3.5 w-3.5 text-slate-400" />
              {isFirebaseSaving ? "Publishing..." : "Push Run Statistics to Firebase"}
            </button>
            {reportSuccessMsg && (
              <span className="text-[10px] text-emerald-400 font-mono text-center block mt-1">{reportSuccessMsg}</span>
            )}
          </div>

          {/* Sub-block 3: Download PDF Report with Proper Documents & Live Dashboard details */}
          <div className="border-t border-slate-900 pt-3 space-y-2.5">
            <div className="flex justify-between items-center">
              <label className="text-[11px] font-mono text-slate-400 block uppercase">Operational Documentation Print Studio</label>
              <span className="bg-blue-500/10 text-blue-400 border border-blue-500/25 px-1.5 py-0.5 rounded text-[8px] font-mono uppercase tracking-wider">PDF Report Engine</span>
            </div>

            <p className="text-[9.5px] text-slate-500 leading-relaxed font-sans">
              Compile a complete formatted PDF analytics document comprising classic Kendall queueing theories compared with live simulated results. Includes dispenser efficiency diagnostics and tactical action proposals.
            </p>

            <button
              onClick={handleDownloadPdf}
              className="w-full py-2.5 px-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-450 hover:to-teal-450 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md shadow-emerald-500/5 cursor-pointer flex items-center justify-center gap-2"
            >
              <FileDown className="h-4 w-4" />
              Download PDF Report
            </button>

            {/* Document contents listing checklist */}
            <div className="bg-slate-900/30 rounded-xl p-3 border border-slate-900/60 space-y-1.5">
              <span className="text-[8.5px] font-mono text-slate-500 uppercase tracking-wider block">Compiled Chapters inside PDF document:</span>
              <ul className="space-y-1 text-[9px] text-slate-400 list-disc list-inside">
                <li><span className="font-semibold text-slate-200">M/M/c Kendall Mathematical Models</span> proof validation</li>
                <li><span className="font-semibold text-slate-200">Live Station Metrics Dashboard</span> performance summary</li>
                <li><span className="font-semibold text-slate-200">Dispenser Yields Diagnostics</span> & throughput efficiency audit</li>
                <li><span className="font-semibold text-slate-200">Heuristic Bottleneck Recommendations</span> action protocol</li>
              </ul>
            </div>
          </div>

          {/* Database Info & Error Messages */}
          {firebaseError && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl p-3 flex gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="text-[10px] leading-relaxed select-text font-mono truncate">
                Firestore Sync Warning: {firebaseError}
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Parameters tuning cabinet */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-emerald-400" />
            <h3 className="text-xs uppercase font-mono text-slate-400 font-semibold tracking-wider">Dynamic Parameters</h3>
          </div>

          {/* Preset Buttons */}
          <div className="space-y-2">
            <span className="text-[11px] font-mono text-slate-500 uppercase">Traffic Presets Profile</span>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(timePresets) as TimeOfDay[]).map((timeName) => (
                <button
                  key={timeName}
                  onClick={() =>
                    onChangeConfig({
                      timeOfDay: timeName,
                      lambda: timePresets[timeName],
                    })
                  }
                  className={`py-2 px-3 rounded-lg text-xs font-semibold text-left border flex flex-col justify-between transition-all cursor-pointer ${
                    config.timeOfDay === timeName
                      ? "bg-gradient-to-br from-slate-900 to-slate-950 text-white border-emerald-500/40"
                      : "bg-slate-900/30 text-slate-400 border-slate-900/100 hover:border-slate-850"
                  }`}
                >
                  <span className="text-[10px] text-slate-500 font-mono">Profile</span>
                  <div className="flex justify-between items-center w-full">
                    <span className="font-sans font-medium text-slate-200">{timeName}</span>
                    <span className="text-xs font-mono text-emerald-400 font-bold">&lambda;={timePresets[timeName]}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Slider 1: Lambda */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">&lambda; (Arrival Rate / hr)</span>
              <span className="text-white font-bold">{config.lambda} cars/hr</span>
            </div>
            <input
              type="range"
              min="1"
              max="35"
              value={config.lambda}
              onChange={(e) => onChangeConfig({ lambda: Number(e.target.value) })}
              className="w-full h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Slider 2: Mu */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">&mu; (Service Rate per pump / hr)</span>
              <span className="text-white font-bold">{config.mu} served/hr</span>
            </div>
            <input
              type="range"
              min="1"
              max="15"
              value={config.mu}
              onChange={(e) => onChangeConfig({ mu: Number(e.target.value) })}
              className="w-full h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <p className="text-[10px] text-slate-500 font-sans">
              Fueling takes ~{Math.round(60 / config.mu)} mins per customer
            </p>
          </div>

          {/* Slider 3: Servers count c */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-400">c (Dispensers Available)</span>
              <span className="text-white font-bold">{config.c} servers</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={config.c}
              onChange={(e) => onChangeConfig({ c: Number(e.target.value) })}
              className="w-full h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
          </div>

          {/* Extra options togglers */}
          <div className="border-t border-slate-900 pt-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <div className="space-y-0.5">
                <span className="text-slate-350 font-semibold block">VIP Priority Lane</span>
                <span className="text-[10px] text-slate-500 block">Accelerates VIP served durations</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.vipEnabled}
                  onChange={(e) => onChangeConfig({ vipEnabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="space-y-0.5">
                <span className="text-slate-350 font-semibold block">Petrol vs Diesel division</span>
                <span className="text-[10px] text-slate-500 block">Isolates separate pipelines</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.separateQueues}
                  onChange={(e) => onChangeConfig({ separateQueues: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Realtime visual simulation field */}
      <div className="xl:col-span-2 space-y-8 flex flex-col pt-0">
        {/* Live Counters Board */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 grid grid-cols-3 gap-2">
          <div className="text-center p-2.5">
            <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Queue Size</span>
            <div className="text-2xl font-bold text-amber-500 font-mono">{queuedVehicles.length}</div>
          </div>
          <div className="text-center p-2.5 border-x border-slate-905">
            <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Sales (USD)</span>
            <div className="text-2xl font-bold text-emerald-500 font-mono">{formatCurrency(metrics.fuelSalesRevenue)}</div>
          </div>
          <div className="text-center p-2.5">
            <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">Avg Waiting</span>
            <div className="text-2xl font-bold text-blue-400 font-mono">{metrics.averageWaitTimeSim.toFixed(1)}m</div>
          </div>
        </div>

        {/* The Station Field Board */}
        <div className="bg-radial from-slate-900/60 to-slate-950 border border-slate-800 rounded-3xl p-6 relative overflow-hidden flex-1 min-h-[460px] flex flex-col justify-between">
          
          {/* Active Servers Block (The dispensers field) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-mono text-slate-400 tracking-wider font-semibold">Fuel Dispensers Hub</span>
              <div className="flex gap-2 text-[10px] text-slate-500 uppercase">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-slate-800"></span> Idle</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Fueling</span>
              </div>
            </div>

            {/* Dispersion grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {dispensers.map((d) => {
                const currentVehicle = d.currentVehicleId;
                const isBusy = currentVehicle !== null;

                return (
                  <div
                    key={d.id}
                    className={`p-4 rounded-xl border relative transition-all flex flex-col justify-between min-h-[110px] ${
                      isBusy
                        ? "bg-slate-900/60 border-emerald-500/20 shadow-lg shadow-emerald-500/2"
                        : "bg-slate-905 border-slate-850 opacity-80"
                    }`}
                  >
                    <div>
                      {/* Name & status indicator */}
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-xs font-mono font-bold text-slate-300">Dispenser {d.id}</span>
                        <span className={`w-2 h-2 rounded-full ${isBusy ? "bg-emerald-500 animate-pulse" : "bg-slate-700"}`}></span>
                      </div>
                      <div className="text-[9px] text-slate-500 font-mono">
                        {d.fuelType} &bull; {d.isVIPOnly ? "VIP" : "Std"}
                      </div>
                    </div>

                    {/* Active vehicle being served */}
                    {isBusy ? (
                      <div className="space-y-1 mt-4">
                        <div className="flex gap-1.5 items-center bg-slate-950/40 p-1.5 rounded-lg border border-slate-800">
                          <Fuel className="h-3.5 w-3.5 text-emerald-400" />
                          <div className="text-[10px] text-slate-300 truncate w-full">
                            Serving {currentVehicle.slice(0, 4)}...
                          </div>
                        </div>
                        {/* Simulation fuel meter slider / animated progress */}
                        <div className="w-full bg-slate-800 rounded-full h-1 relative overflow-hidden">
                          <motion.div
                            initial={{ width: "10%" }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 3 / config.speed }}
                            className="bg-emerald-500 h-full"
                          ></motion.div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-500 flex items-center gap-1 justify-center py-2">
                        <UserCheck className="h-3 w-3" />
                        Pump Idle
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ROAD LANE BLOCK (The queue lane of incoming vehicles) */}
          <div className="space-y-3 mt-12 bg-slate-900/30 p-5 rounded-2xl border border-slate-850/100">
            <span className="text-xs uppercase font-mono text-slate-400 tracking-wider block">Station Lane Waiting Line (Queue buffer)</span>
            
            <div id="queue-lane" className="min-h-[70px] flex items-center bg-slate-950/60 rounded-xl relative overflow-x-auto p-3 gap-3 border border-slate-850">
              <AnimatePresence>
                {queuedVehicles.length > 0 ? (
                  queuedVehicles.map((v, idx) => {
                    const iconMap = {
                      Car: <Car className="h-4 w-4" />,
                      Motorbike: <Bike className="h-4 w-4" />,
                      "Diesel Truck": <Truck className="h-4 w-4" />,
                    };

                    const typeColors = {
                      Car: "border-blue-500/20 text-blue-400 bg-blue-500/5",
                      Motorbike: "border-purple-500/20 text-purple-400 bg-purple-500/5",
                      "Diesel Truck": "border-amber-500/20 text-amber-500 bg-amber-500/5",
                    };

                    return (
                      <motion.div
                        key={v.id}
                        initial={{ opacity: 0, scale: 0.8, x: -30 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: -20 }}
                        transition={{ type: "spring", stiffness: 300, damping: 25 }}
                        className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 border rounded-xl min-w-[110px] ${typeColors[v.type]} ${
                          v.isVIP ? "ring-1 ring-amber-500/30" : ""
                        }`}
                      >
                        {iconMap[v.type]}
                        <div className="flex-1 min-w-0">
                          <div className="text-[10px] font-mono leading-none truncate flex justify-between">
                            <span className="text-white font-semibold">#{idx + 1}</span>
                            {v.isVIP && <span className="text-[9px] text-amber-400 font-bold">&#9733; VIP</span>}
                          </div>
                          <div className="text-[8px] text-slate-500 mt-1 font-mono">
                            Wait: {(metrics.ticks - v.arrivalTime)}t
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                ) : (
                  <div className="text-xs text-slate-500 h-10 flex items-center justify-center w-full">
                    No vehicles queued. Double lambda or switch presets to populate the lane.
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
