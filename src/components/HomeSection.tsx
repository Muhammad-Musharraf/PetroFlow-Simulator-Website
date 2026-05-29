import { motion } from "motion/react";
import { 
  Play, 
  ClipboardList, 
  Waves, 
  Cpu, 
  BarChart3, 
  HelpCircle,
  Cloud,
  Database,
  Trash2,
  FileText,
  Clock as ClockIcon
} from "lucide-react";
import { TimeOfDay, SimulationConfig } from "../types";
import { SimReport } from "../firebase";

interface HomeSectionProps {
  onStartSimulation: () => void;
  onNavigate: (tab: string) => void;
  lambdaPresets: Record<TimeOfDay, number>;
  firebaseConfigs: { id: string; name: string; data: SimulationConfig }[];
  firebaseReports: SimReport[];
  onLoadConfig: (config: SimulationConfig) => void;
  onDeleteConfig: (id: string) => Promise<void>;
  onDeleteReport: (id: string) => Promise<void>;
  firebaseError?: string | null;
}

export default function HomeSection({
  onStartSimulation,
  onNavigate,
  lambdaPresets,
  firebaseConfigs,
  firebaseReports,
  onLoadConfig,
  onDeleteConfig,
  onDeleteReport,
  firebaseError,
}: HomeSectionProps) {
  const formatCurrency = (val: number) => `$${val.toFixed(2)}`;

  const securityRulesString = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }

    function isValidId(id) {
      return id is string && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$');
    }

    function isValidConfig(data) {
      return data.lambda is number &&
             data.mu is number &&
             data.c is number &&
             data.timeOfDay is string &&
             data.speed is number &&
             data.separateQueues is bool &&
             data.vipEnabled is bool &&
             data.fuelPricePetrol is number &&
             data.fuelPriceDiesel is number;
    }

    function isValidReport(data) {
      return data.ticks is number &&
             data.totalServed is number &&
             data.totalArrivals is number &&
             data.maxQueueLength is number &&
             data.averageWaitTime is number &&
             data.fuelSalesRevenue is number &&
             data.config is map;
    }

    match /configs/{configId} {
      allow read: if true;
      allow create, update: if isValidId(configId) && isValidConfig(request.resource.data);
      allow delete: if true;
    }

    match /reports/{reportId} {
      allow read: if true;
      allow create: if isValidId(reportId) && isValidReport(request.resource.data);
      allow delete: if true;
    }
  }
}`;

  const hasPermissionsError = firebaseError && (
    firebaseError.includes("permissions") ||
    firebaseError.includes("PERMISSION_DENIED") ||
    firebaseError.includes("insufficient")
  );

  const handleCopyRules = () => {
    navigator.clipboard.writeText(securityRulesString);
    alert("Firestore Security Rules copied safely! Now paste them in your Firebase Console.");
  };
  
  return (
    <div id="home-view" className="space-y-12">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-radial from-slate-900/40 to-slate-950 border border-slate-800 p-8 md:p-12 text-center">
        {/* Decorative Particle Accents */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-500 via-emerald-500 to-transparent"></div>
        
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative max-w-3xl mx-auto space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 border border-emerald-500/30 text-emerald-400 font-mono text-xs font-semibold uppercase tracking-wider">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            M/M/c Queue Theory Engine Active
          </div>

          <h1 className="text-4xl md:text-5xl font-sans font-bold tracking-tight text-white leading-tight">
            Smart Petrol Pump <br className="hidden md:inline" />
            <span className="bg-gradient-to-r from-blue-400 via-emerald-400 to-amber-400 bg-clip-text text-transparent">
              Queue Simulation & Management
            </span>
          </h1>

          <p className="text-base md:text-lg text-slate-300 font-sans max-w-2xl mx-auto leading-relaxed">
            An advanced graphical queueing researcher tool simulating petrol station bottlenecks. Model dynamic arrivals, dispenser service speeds, and multiple fuel pumps using Kendall's Operations Research notation.
          </p>

          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <button
              id="btn-start-sim"
              onClick={onStartSimulation}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-400 hover:to-blue-500 text-slate-950 font-semibold shadow-lg shadow-emerald-500/10 hover:shadow-emerald-500/20 transition-all flex items-center gap-3 cursor-pointer"
            >
              <Play className="h-5 w-5 fill-slate-950 stroke-none" />
              Launch Live Simulation
            </button>
            <button
              id="btn-nav-theory"
              onClick={() => onNavigate("theory")}
              className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold transition-all flex items-center gap-2 cursor-pointer"
            >
              <ClipboardList className="h-5 w-5 text-slate-400" />
              Explore Queue Theory
            </button>
          </div>
        </motion.div>
      </div>

      {/* Grid Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* M/M/c card */}
        <motion.div
          whileHover={{ y: -4 }}
          className="bg-slate-950 border border-slate-800 rounded-2xl p-6 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-colors"></div>
          <div className="h-12 w-12 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-5">
            <Waves className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-sans font-semibold text-white mb-2">Dynamic M/M/c Theory</h3>
          <p className="text-slate-400 text-sm leading-relaxed mb-4">
            Model poisson arrivals and exponential services with up to 10 digital fuel dispensers. Measure average wait times, system sizes, and utilization live.
          </p>
          <button
            onClick={() => onNavigate("theory")}
            className="text-xs font-mono text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            Review Formulas & rArr;
          </button>
        </motion.div>

        {/* AI advisor card */}
        <motion.div
          whileHover={{ y: -4 }}
          className="bg-slate-950 border border-slate-800 rounded-2xl p-6 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-colors"></div>
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-5">
            <Cpu className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-sans font-semibold text-white mb-2">AI-Powered Optimization</h3>
          <p className="text-slate-400 text-sm leading-relaxed mb-4">
            Leverage advanced intelligence (Gemini 3.5 Flash) to generate operational recommendations. Customize shift staffing, dispenser layouts, and fuel line structures dynamically.
          </p>
          <button
            onClick={() => onNavigate("ai")}
            className="text-xs font-mono text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            Get AI Prediction & rArr;
          </button>
        </motion.div>

        {/* Realtime dashboards card */}
        <motion.div
          whileHover={{ y: -4 }}
          className="bg-slate-950 border border-slate-800 rounded-2xl p-6 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-colors"></div>
          <div className="h-12 w-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-5">
            <BarChart3 className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-sans font-semibold text-white mb-2">Analytics Dashboards</h3>
          <p className="text-slate-400 text-sm leading-relaxed mb-4">
            Interpretable Recharts panels plotting live dynamic changes of queue size, wait times, fuel sales revenue, and comparison metrics that validate mathematical queue limits.
          </p>
          <button
            onClick={() => onNavigate("charts")}
            className="text-xs font-mono text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            Open Analytics & rArr;
          </button>
        </motion.div>
      </div>

      {/* Traffic Presets Panel */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <HelpCircle className="h-5 w-5 text-emerald-400" />
          <h3 className="text-lg font-sans font-semibold text-white">Dynamic Traffic Profiles Preset</h3>
        </div>
        <p className="text-slate-400 text-sm mb-6 max-w-2xl leading-relaxed">
          The system models arrival rates representing peak traffic structures across standard intervals:
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-xs font-mono text-blue-400 font-semibold uppercase mb-1">Morning Peak</div>
            <div className="text-3xl font-extrabold text-white mb-1">&lambda; = {lambdaPresets["Morning"]}</div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Incoming Cars / hr</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-xs font-mono text-emerald-400 font-semibold uppercase mb-1">Afternoon Steady</div>
            <div className="text-3xl font-extrabold text-white mb-1">&lambda; = {lambdaPresets["Afternoon"]}</div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Incoming Cars / hr</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-xs font-mono text-amber-400 font-semibold uppercase mb-1">Evening Rush</div>
            <div className="text-3xl font-extrabold text-white mb-1">&lambda; = {lambdaPresets["Evening Rush"]}</div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Incoming Cars / hr</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-xs font-mono text-violet-400 font-semibold uppercase mb-1">Night Slow</div>
            <div className="text-3xl font-extrabold text-white mb-1">&lambda; = {lambdaPresets["Night"]}</div>
            <div className="text-[10px] text-slate-400 uppercase font-semibold">Incoming Cars / hr</div>
          </div>
        </div>
      </div>

      {/* FIREBASE SYNCED CLOUD DATA PANELS */}
      <div className="space-y-6">
        {hasPermissionsError && (
          <div className="bg-rose-950/40 border border-rose-800/80 rounded-2xl p-6 space-y-4">
            <div className="flex items-start gap-3">
              <span className="p-2 ml-1 rounded-lg bg-rose-500/10 text-rose-400">
                <Cloud className="h-6 w-6" />
              </span>
              <div className="space-y-1 pr-4">
                <h4 className="text-sm font-sans font-bold text-white flex items-center gap-2">
                  🔒 Firestore Security Rules Adjustment Required
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                  Your application is linked to the Firestore database <code className="bg-slate-900 px-1 py-0.5 rounded text-rose-400 font-bold select-all">petroflow-simulator</code>, but the read/write requests are blocked. New databases are locked by default to prevent unauthorized access.
                </p>
              </div>
            </div>

            <div className="bg-slate-950/80 border border-slate-900 rounded-xl p-4 space-y-3.5">
              <span className="text-[11px] font-mono text-slate-400 block uppercase tracking-wider">Quick Resolution Path:</span>
              <div className="text-xs text-slate-400 space-y-2 leading-relaxed">
                <p>
                  1. Launch your Firebase Database security rules editor page directly in your browser:
                  <a
                    href="https://console.firebase.google.com/project/petroflow-simulator/firestore/rules"
                    target="_blank"
                    rel="noreferrer referrer"
                    className="inline-flex items-center gap-1.5 ml-1.5 text-blue-400 hover:text-blue-300 font-semibold underline"
                  >
                    Open Firestore Rules Console &rArr;
                  </a>
                </p>
                <p>
                  2. Copy the pre-validated simulation rules below:
                  <button
                    onClick={handleCopyRules}
                    className="ml-2.5 py-1 px-2.5 bg-blue-500 hover:bg-blue-400 text-slate-950 text-[10px] font-bold rounded-lg transition-colors cursor-pointer select-none"
                  >
                    Copy Rules Code
                  </button>
                </p>
              </div>

              <div className="relative">
                <pre className="text-[10px] font-mono leading-relaxed bg-slate-900 text-slate-300 p-4 rounded-xl max-h-[160px] overflow-y-auto select-all border border-slate-850">
                  {securityRulesString}
                </pre>
              </div>
              <p className="text-[10px] text-slate-500 font-sans italic">
                * Once pasted and published inside Firebase console, reload this simulator tab to begin cloud state sync.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* CLOUD CONFIGURATIONS SECTION */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Cloud className="h-5 w-5 text-blue-400" />
              <h3 className="text-lg font-sans font-semibold text-white">Saved Cloud Configs</h3>
            </div>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              These simulation setups are saved directly on your Firebase instance and loaded dynamically into the active engine state.
            </p>

            <div className="space-y-3.5 max-h-[360px] overflow-y-auto pr-1">
              {firebaseConfigs.length > 0 ? (
                firebaseConfigs.map((cfg) => (
                  <div key={cfg.id} className="bg-slate-900/60 border border-slate-800/80 hover:border-blue-500/20 rounded-xl p-4 flex items-center justify-between transition-all">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                        <Database className="h-3 w-3 text-blue-400" />
                        {cfg.name}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        &lambda; = {cfg.data.lambda} | &mu; = {cfg.data.mu} | c = {cfg.data.c} | {cfg.data.timeOfDay}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onLoadConfig(cfg.data)}
                        className="py-1.5 px-3 rounded-lg text-[11px] font-bold bg-blue-500 hover:bg-blue-400 text-slate-950 transition-colors cursor-pointer"
                      >
                        Load Config
                      </button>
                      <button
                        onClick={() => onDeleteConfig(cfg.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        title="Delete Preset"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 border border-dashed border-slate-850 rounded-xl">
                  <span className="text-xs text-slate-500 font-sans block mb-1">No configurations saved on your database yet.</span>
                  <span className="text-[10px] text-slate-650 font-mono">Configure parameters and tap "Save Config to Firebase" inside Simulator!</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CLOUD HISTORICAL RUNS SECTION */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <FileText className="h-5 w-5 text-emerald-400" />
              <h3 className="text-lg font-sans font-semibold text-white">Firebase Simulation History</h3>
            </div>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Historical performance records of your run sessions captured and published on your cloud instance Firestore.
            </p>

            <div className="space-y-3.5 max-h-[360px] overflow-y-auto pr-1">
              {firebaseReports.length > 0 ? (
                firebaseReports.map((rep) => (
                  <div key={rep.id} className="bg-slate-900/60 border border-slate-800/80 hover:border-emerald-500/20 rounded-xl p-4 flex items-center justify-between transition-all">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                        <ClockIcon className="h-3 w-3 text-emerald-400" />
                        Run Captured ({rep.ticks} Ticks)
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        Served: <span className="text-white font-bold">{rep.totalServed}</span> | Rev: <span className="text-emerald-400 font-bold">{formatCurrency(rep.fuelSalesRevenue)}</span> | Max Queue: <span className="text-amber-500 font-bold">{rep.maxQueueLength}</span>
                      </div>
                      <div className="text-[9px] text-slate-500 font-mono">
                        Saved: {new Date(rep.createdAt).toLocaleTimeString()} {new Date(rep.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => onDeleteReport(rep.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      title="Delete Run Record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 border border-dashed border-slate-850 rounded-xl">
                  <span className="text-xs text-slate-500 font-sans block mb-1">No simulation runs recorded on your database yet.</span>
                  <span className="text-[10px] text-slate-650 font-mono">Record runs and tap "Publish Report to Firebase" inside Simulator!</span>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>
  );
}
