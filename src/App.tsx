import React, { useState, useEffect, useRef } from "react";
import {
  Home,
  Waves,
  BarChart3,
  Cpu,
  BookOpen,
  Info,
  Clock,
  LayoutGrid
} from "lucide-react";

import {
  SimulationConfig,
  QueueSystemMetrics,
  Vehicle,
  Dispenser,
  HistoricalDataPoint,
  TimeOfDay
} from "./types";

import { DEFAULT_LAMBDA_PRESETS } from "./queueEngine";

import { 
  getSavedConfigs, 
  saveConfig, 
  deleteConfig, 
  getSavedReports, 
  saveSimReport, 
  deleteReport,
  SimReport,
  saveLiveConfigDirect,
  getLiveConfigDirect
} from "./firebase";

// Sub-components
import HomeSection from "./components/HomeSection";
import SimulationSection from "./components/SimulationSection";
import DashboardCharts from "./components/DashboardCharts";
import TheorySection from "./components/TheorySection";
import AiPredictSection from "./components/AiPredictSection";
import AboutSection from "./components/AboutSection";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("home");

  // Simulation parameters config
  const [config, setConfig] = useState<SimulationConfig>({
    lambda: 10,
    mu: 5,
    c: 3,
    timeOfDay: "Afternoon",
    speed: 1,
    separateQueues: false,
    vipEnabled: false,
    fuelPricePetrol: 3.45,
    fuelPriceDiesel: 3.90,
  });

  // Simulation run state
  const [runState, setRunState] = useState<"idle" | "running" | "paused">("idle");
  const [tick, setTick] = useState<number>(0);

  // Simulation entities
  const [queuedVehicles, setQueuedVehicles] = useState<Vehicle[]>([]);
  const [dispensers, setDispensers] = useState<Dispenser[]>([]);

  // Simulation outputs metrics
  const [metrics, setMetrics] = useState<QueueSystemMetrics>({
    ticks: 0,
    totalServed: 0,
    totalArrivals: 0,
    currentQueueLength: 0,
    maxQueueLength: 0,
    cumulativeWaitTime: 0,
    averageWaitTimeSim: 0,
    averageQueueLengthSim: 0,
    fuelSalesRevenue: 0,
    activeDispensersCount: 0,
    idlePercentage: 100,
  });

  // Simulation timeline historical statistics
  const [history, setHistory] = useState<HistoricalDataPoint[]>([]);

  // Firebase integration states
  const [firebaseConfigs, setFirebaseConfigs] = useState<{ id: string; name: string; data: SimulationConfig }[]>([]);
  const [firebaseReports, setFirebaseReports] = useState<SimReport[]>([]);
  const [isFirebaseSaving, setIsFirebaseSaving] = useState<boolean>(false);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);

  const loadFirebaseData = async () => {
    try {
      setFirebaseError(null);
      const confs = await getSavedConfigs();
      const reps = await getSavedReports();
      setFirebaseConfigs(confs);
      setFirebaseReports(reps);
      
      // Automatically load previous inputs on tab reload to fulfill direct input database saving constraints
      const liveCfg = await getLiveConfigDirect();
      if (liveCfg) {
        setConfig(liveCfg);
      }
    } catch (err: any) {
      console.error(err);
      setFirebaseError(err.message || String(err));
    }
  };

  useEffect(() => {
    loadFirebaseData();
  }, []);

  // Direct Auto-Sync: Whenever any inputs are changed, save them directly to firebase database immediately
  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        await saveLiveConfigDirect(config);
      } catch (err) {
        console.warn("Direct input auto-sync to Firebase failed: ", err);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [config]);

  const handleSaveConfigToFirebase = async (presetName: string) => {
    setIsFirebaseSaving(true);
    try {
      setFirebaseError(null);
      await saveConfig(presetName, config);
      await loadFirebaseData();
    } catch (err: any) {
      console.error(err);
      setFirebaseError(err.message || String(err));
    } finally {
      setIsFirebaseSaving(false);
    }
  };

  const handleDeleteConfigFromFirebase = async (id: string) => {
    try {
      setFirebaseError(null);
      await deleteConfig(id);
      await loadFirebaseData();
    } catch (err: any) {
      console.error(err);
      setFirebaseError(err.message || String(err));
    }
  };

  const handleSaveReportToFirebase = async () => {
    setIsFirebaseSaving(true);
    try {
      setFirebaseError(null);
      await saveSimReport({
        ticks: metrics.ticks,
        totalServed: metrics.totalServed,
        totalArrivals: metrics.totalArrivals,
        maxQueueLength: metrics.maxQueueLength,
        averageWaitTime: metrics.averageWaitTimeSim,
        fuelSalesRevenue: metrics.fuelSalesRevenue,
        config: config
      });
      await loadFirebaseData();
    } catch (err: any) {
      console.error(err);
      setFirebaseError(err.message || String(err));
    } finally {
      setIsFirebaseSaving(false);
    }
  };

  const handleDeleteReportFromFirebase = async (id: string) => {
    try {
      setFirebaseError(null);
      await deleteReport(id);
      await loadFirebaseData();
    } catch (err: any) {
      console.error(err);
      setFirebaseError(err.message || String(err));
    }
  };

  // Refs for loop state to avoid React effects re-render races
  const simInterval = useRef<NodeJS.Timeout | null>(null);
  const stateRef = useRef({ runState, config, tick, queuedVehicles, dispensers, metrics, history });

  // Keep stateRef up to date immediately on every commit
  useEffect(() => {
    stateRef.current = { runState, config, tick, queuedVehicles, dispensers, metrics, history };
  }, [runState, config, tick, queuedVehicles, dispensers, metrics, history]);

  // Adjust dispensers array dynamically when config.c changes
  useEffect(() => {
    setDispensers((prev) => {
      const currentCount = prev.length;
      const targetCount = config.c;

      if (currentCount === targetCount) return prev;

      if (currentCount < targetCount) {
        // Add new dispensers
        const newDispensers = [...prev];
        for (let i = currentCount + 1; i <= targetCount; i++) {
          newDispensers.push({
            id: i,
            name: `Pump #${i}`,
            status: "Idle",
            fuelType: i % 2 === 0 ? "Diesel" : "Petrol",
            isVIPOnly: i === targetCount && config.vipEnabled,
            currentVehicleId: null,
            totalBusyTime: 0,
            totalServed: 0,
            totalFuelSold: 0,
            efficiency: 1 + (targetCount - i) * 0.05, // Slight variations for realistic operations
          });
        }
        return newDispensers;
      } else {
        // Remove surplus dispensers and flush their vehicles
        return prev.slice(0, targetCount);
      }
    });
  }, [config.c, config.vipEnabled]);

  // Handle Simulation Start/Resume
  const handleStart = () => {
    setRunState("running");
  };

  // Handle Simulation Pause
  const handlePause = () => {
    setRunState("paused");
  };

  // Handle Dynamic optimization override callback from Gemini
  const handleApplyOptimalPumps = (pumpCount: number) => {
    // bound between 1 to 10
    const bounded = Math.max(1, Math.min(10, pumpCount));
    setConfig((prev) => ({ ...prev, c: bounded }));
  };

  // Simulate resetting entire layout
  const handleReset = () => {
    setRunState("idle");
    setTick(0);
    setQueuedVehicles([]);
    setDispensers((prev) =>
      prev.map((d) => ({
        ...d,
        status: "Idle",
        currentVehicleId: null,
        totalBusyTime: 0,
        totalServed: 0,
        totalFuelSold: 0,
      }))
    );
    setMetrics({
      ticks: 0,
      totalServed: 0,
      totalArrivals: 0,
      currentQueueLength: 0,
      maxQueueLength: 0,
      cumulativeWaitTime: 0,
      averageWaitTimeSim: 0,
      averageQueueLengthSim: 0,
      fuelSalesRevenue: 0,
      activeDispensersCount: 0,
      idlePercentage: 100,
    });
    setHistory([]);
  };

  // Main Simulation Loop ticking interval
  useEffect(() => {
    if (runState !== "running") {
      if (simInterval.current) clearInterval(simInterval.current);
      return;
    }

    const runTick = () => {
      const currentTick = stateRef.current.tick;
      const activeConfig = stateRef.current.config;
      const activeQueue = [...stateRef.current.queuedVehicles];
      const activeDispensers = [...stateRef.current.dispensers];
      const activeMetrics = { ...stateRef.current.metrics };
      const activeHistory = [...stateRef.current.history];

      const nextTick = currentTick + 1;

      // 1. DYNAMIC ARRIVALS: Roll chance of vehicle arrival based on lambda presets
      // Each tick represents e.g., 2 minutes of real-life operations.
      // λ is in customers/hour. So base probability per tick = (λ * 2) / 60 = λ / 30
      const arrivalProb = activeConfig.lambda / 30;
      const randomRoll = Math.random();
      
      let newArrival: Vehicle | null = null;
      let arrivalsCount = activeMetrics.totalArrivals;

      if (randomRoll < arrivalProb) {
        // Roll vehicle type: 70% Car, 20% Bike, 10% Truck
        const rollType = Math.random();
        let type: "Car" | "Motorbike" | "Diesel Truck" = "Car";
        let fuelReqPercent = 0.5 + Math.random() * 0.7; // random scaling
        let baseFuel = 10; // default for Car in gallons

        if (rollType > 0.7 && rollType <= 0.9) {
          type = "Motorbike";
          baseFuel = 3;
        } else if (rollType > 0.9) {
          type = "Diesel Truck";
          baseFuel = 50;
        }

        const isVIP = Math.random() < 0.15 && activeConfig.vipEnabled;

        newArrival = {
          id: `V-${nextTick}-${Math.floor(Math.random() * 1000)}`,
          type,
          arrivalTime: nextTick,
          serviceStartTime: null,
          servedAt: null,
          serviceDuration: Math.max(
            2,
            Math.round((60 / activeConfig.mu) * (0.6 + Math.random() * 0.8))
          ), // service time centered around mu
          fuelRequired: Math.round(baseFuel * fuelReqPercent * 10) / 10,
          fuelType: type === "Diesel Truck" ? "Diesel" : "Petrol",
          isVIP,
          status: "waiting",
        };

        activeQueue.push(newArrival);
        arrivalsCount += 1;
      }

      // 2. DISPENSERS ALLOCATION & ADVANCEMET
      let servedCount = activeMetrics.totalServed;
      let revenueSold = activeMetrics.fuelSalesRevenue;

      // Update busyness and complete serving for active pumps
      const updatedDispensers = activeDispensers.map((d) => {
        let dispenserObj = { ...d };

        if (dispenserObj.currentVehicleId) {
          // Increment busy log
          dispenserObj.totalBusyTime += 1;

          // Check if fueling duration is reached (e.g. assume a standard of 4 ticks for processing)
          const isComplete = dispenserObj.totalBusyTime % 4 === 0 && Math.random() < 0.45;

          if (isComplete) {
            // complete fueling, generate billing
            const price =
              dispenserObj.fuelType === "Diesel"
                ? activeConfig.fuelPriceDiesel
                : activeConfig.fuelPricePetrol;

            // Generate some arbitrary average gallons pumped
            const Gals = Math.round((8 + Math.random() * 15) * 10) / 10;

            dispenserObj.currentVehicleId = null;
            dispenserObj.status = "Idle" as const;
            dispenserObj.totalServed += 1;
            dispenserObj.totalFuelSold += Gals;

            servedCount += 1;
            revenueSold += Gals * price;
          }
        }

        // If dispenser idle, check if we can assign from waiting lane
        if (!dispenserObj.currentVehicleId && activeQueue.length > 0) {
          // Find standard vehicle to serve (supports priority queue if VIP enabled)
          let vIndex = 0;
          if (activeConfig.vipEnabled) {
            const hasVip = activeQueue.findIndex((v) => v.isVIP);
            if (hasVip !== -1) vIndex = hasVip;
          }

          const vehicleToServe = activeQueue[vIndex];
          if (vehicleToServe) {
            activeQueue.splice(vIndex, 1); // remove vehicle

            dispenserObj.currentVehicleId = vehicleToServe.id;
            dispenserObj.status = "Busy" as const;

            // Log total wait time
            const waitTime = nextTick - vehicleToServe.arrivalTime;
            activeMetrics.cumulativeWaitTime += waitTime;
          }
        }

        return dispenserObj;
      });

      // 3. STATISTICAL SUMMARIES:
      const currentQueueLength = activeQueue.length;
      const maxQueueLength = Math.max(activeMetrics.maxQueueLength, currentQueueLength);
      
      // Moving metrics calculations
      const averageQueueLengthSim =
        (activeMetrics.averageQueueLengthSim * currentTick + currentQueueLength) / nextTick;

      const completedWaitTimeAvg =
        servedCount > 0 ? activeMetrics.cumulativeWaitTime / servedCount : 0;

      // Update metrics
      const nextMetrics: QueueSystemMetrics = {
        ticks: nextTick,
        totalServed: servedCount,
        totalArrivals: arrivalsCount,
        currentQueueLength,
        maxQueueLength,
        cumulativeWaitTime: activeMetrics.cumulativeWaitTime,
        averageWaitTimeSim: completedWaitTimeAvg,
        averageQueueLengthSim,
        fuelSalesRevenue: revenueSold,
        activeDispensersCount: updatedDispensers.filter((d) => d.status === "Busy").length,
        idlePercentage:
          Math.round(
            (updatedDispensers.filter((d) => d.status === "Idle").length / updatedDispensers.length) * 100
          ),
      };

      // 4. HISTORICAL LOGGER: Save data timeline snapshots for Recharts
      if (nextTick % 4 === 0) {
        let label = `T-${nextTick}`;
        const dataPoint: HistoricalDataPoint = {
          tick: nextTick,
          timeLabel: label,
          queueLength: currentQueueLength,
          averageWaitTime: Number(completedWaitTimeAvg.toFixed(2)),
          dispenserUtilization: Math.round(
            (updatedDispensers.filter((d) => d.status === "Busy").length / updatedDispensers.length) * 100
          ),
          revenue: Math.round(revenueSold),
        };
        activeHistory.push(dataPoint);
      }

      // Update state triggers
      setTick(nextTick);
      setQueuedVehicles(activeQueue);
      setDispensers(updatedDispensers);
      setMetrics(nextMetrics);
      setHistory(activeHistory);
    };

    // calculate interval based on configured sim multiplier and bind
    simInterval.current = setInterval(runTick, 1000 / config.speed);

    return () => {
      if (simInterval.current) clearInterval(simInterval.current);
    };
  }, [runState, config.speed]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Dynamic Grid Layout */}
      <div className="flex flex-col lg:flex-row flex-1">
        
        {/* SIDEBAR NAVIGATION PANEL */}
        <aside className="w-full lg:w-72 bg-slate-950 border-r border-slate-900 px-6 py-8 space-y-8 flex flex-col justify-between">
          <div className="space-y-6">
            {/* Header logo, keeping it clean, objective and literal per guidelines */}
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-emerald-500/10 to-emerald-400/20 border border-emerald-500/20 text-emerald-400">
                <LayoutGrid className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-md font-sans font-bold leading-tight text-white tracking-tight">Smart Queue Sim</h1>
                <p className="text-[10px] text-slate-500 font-mono">M/M/c Operations Engine</p>
              </div>
            </div>

            {/* Sidebar navigation tabs */}
            <nav className="space-y-1.5 pt-4">
              <button
                id="tab-home"
                onClick={() => setActiveTab("home")}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center gap-3 transition-colors cursor-pointer ${
                  activeTab === "home"
                    ? "bg-slate-900 text-white border-l-2 border-emerald-500"
                    : "text-slate-400 hover:bg-slate-900/45 hover:text-slate-250"
                }`}
              >
                <Home className="h-4 w-4" />
                Home Overview
              </button>

              <button
                id="tab-sim"
                onClick={() => setActiveTab("sim")}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center gap-3 transition-colors cursor-pointer ${
                  activeTab === "sim"
                    ? "bg-slate-900 text-white border-l-2 border-emerald-500"
                    : "text-slate-400 hover:bg-slate-900/45 hover:text-slate-250"
                }`}
              >
                <Clock className="h-4 w-4" />
                Queue Simulator
              </button>

              <button
                id="tab-charts"
                onClick={() => setActiveTab("charts")}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center gap-3 transition-colors cursor-pointer ${
                  activeTab === "charts"
                    ? "bg-slate-900 text-white border-l-2 border-emerald-500"
                    : "text-slate-400 hover:bg-slate-900/45 hover:text-slate-250"
                }`}
              >
                <BarChart3 className="h-4 w-4" />
                Live Dashboards
              </button>

              <button
                id="tab-theory"
                onClick={() => setActiveTab("theory")}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center gap-3 transition-colors cursor-pointer ${
                  activeTab === "theory"
                    ? "bg-slate-900 text-white border-l-2 border-emerald-500"
                    : "text-slate-400 hover:bg-slate-900/45 hover:text-slate-250"
                }`}
              >
                <Waves className="h-4 w-4" />
                Queueing Theory
              </button>

              <button
                id="tab-ai"
                onClick={() => setActiveTab("ai")}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center gap-3 transition-colors cursor-pointer ${
                  activeTab === "ai"
                    ? "bg-slate-900 text-white border-l-2 border-emerald-500"
                    : "text-slate-400 hover:bg-slate-900/45 hover:text-slate-250"
                }`}
              >
                <Cpu className="h-4 w-4" />
                AI Strategy Report
              </button>

              <button
                id="tab-about"
                onClick={() => setActiveTab("about")}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center gap-3 transition-colors cursor-pointer ${
                  activeTab === "about"
                    ? "bg-slate-900 text-white border-l-2 border-emerald-500"
                    : "text-slate-400 hover:bg-slate-900/45 hover:text-slate-250"
                }`}
              >
                <BookOpen className="h-4 w-4" />
                OOD & DSA About
              </button>
            </nav>
          </div>

          {/* User info info card & real-time metadata */}
          <div className="p-4 bg-slate-900/40 border border-slate-900 rounded-2xl space-y-2">
            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Operator Profile</div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
              <span className="text-[11px] font-medium text-slate-300">muhammadmusharraf868</span>
            </div>
          </div>
        </aside>

        {/* CORE CONTAINER VIEW */}
        <main className="flex-1 bg-slate-950 px-6 py-8 md:px-10 space-y-8 overflow-y-auto">
          {/* Dynamic Render Tab views */}
          {activeTab === "home" && (
            <HomeSection
              onStartSimulation={() => setActiveTab("sim")}
              onNavigate={(tab) => setActiveTab(tab)}
              lambdaPresets={DEFAULT_LAMBDA_PRESETS}
              firebaseConfigs={firebaseConfigs}
              firebaseReports={firebaseReports}
              onLoadConfig={(cfg) => {
                setConfig(cfg);
                setActiveTab("sim");
              }}
              onDeleteConfig={handleDeleteConfigFromFirebase}
              onDeleteReport={handleDeleteReportFromFirebase}
              firebaseError={firebaseError}
            />
          )}

          {activeTab === "sim" && (
            <SimulationSection
              config={config}
              onChangeConfig={(updates) => setConfig((prev) => ({ ...prev, ...updates }))}
              metrics={metrics}
              runState={runState}
              onStart={handleStart}
              onPause={handlePause}
              onReset={handleReset}
              queuedVehicles={queuedVehicles}
              dispensers={dispensers}
              timePresets={DEFAULT_LAMBDA_PRESETS}
              firebaseConfigs={firebaseConfigs}
              onSaveConfig={handleSaveConfigToFirebase}
              onSaveReport={handleSaveReportToFirebase}
              isFirebaseSaving={isFirebaseSaving}
              firebaseError={firebaseError}
            />
          )}

          {activeTab === "charts" && (
            <DashboardCharts
              history={history}
              dispensers={dispensers}
              totalServed={metrics.totalServed}
              revenue={metrics.fuelSalesRevenue}
              currentQueue={queuedVehicles.length}
            />
          )}

          {activeTab === "theory" && <TheorySection />}

          {activeTab === "ai" && (
            <AiPredictSection
              currentConfig={config}
              onApplyOptimalCount={handleApplyOptimalPumps}
            />
          )}

          {activeTab === "about" && <AboutSection />}
        </main>
      </div>
    </div>
  );
}
