import React, { useState } from "react";
import { calculateTheoreticalMetrics, calculateMM1Metrics } from "../queueEngine";
import { Info, Calculator, Award } from "lucide-react";

export default function TheorySection() {
  const [calcLambda, setCalcLambda] = useState<number>(12);
  const [calcMu, setCalcMu] = useState<number>(5);
  const [calcC, setCalcC] = useState<number>(3);

  // Compute live equations values
  const mmcResult = calculateTheoreticalMetrics(calcLambda, calcMu, calcC);
  const mm1Result = calculateMM1Metrics(calcLambda, calcMu);

  return (
    <div id="theory-view" className="space-y-12">
      {/* Introduction Card */}
      <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl">
            <Info className="h-6 w-6" />
          </div>
          <div className="space-y-3">
            <h2 className="text-2xl font-sans font-bold text-white">The Mathematics of Petrol Pump Dynamics</h2>
            <p className="text-slate-300 text-sm leading-relaxed max-w-3xl">
              Queueing theory relies on statistical probability distributions governing arrivals and services. Petrol station operations typically model two structures depending on available resources: are customers funneling to a single dispenser (M/M/1) or waiting in queues to access multiple dispensers in parallel (M/M/c)?
            </p>
          </div>
        </div>
      </div>

      {/* Equations Layout Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8All">
        {/* M/M/1 Model */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400">M/M/1</span>
            <h3 className="text-lg font-sans font-semibold text-white">Single-Dispenser Model</h3>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            The fundamental queue system with a single server ($c=1$), Poisson arrivals, and exponential service times.
          </p>

          <div className="space-y-5">
            {/* Equation 1: rho */}
            <div className="border border-slate-850 bg-slate-900/40 p-4 rounded-xl space-y-2">
              <div className="text-[10px] font-mono text-slate-500 uppercase">1. Server Utilization (&rho;)</div>
              <div className="flex justify-between items-center">
                <div className="text-white font-mono text-lg">&rho; = &lambda; / &mu;</div>
                <div className="text-slate-400 text-xs">Fraction of time dispenser is busy. System stable if &rho; &lt; 1</div>
              </div>
            </div>

            {/* Equation 2: Lq */}
            <div className="border border-slate-850 bg-slate-900/40 p-4 rounded-xl space-y-2">
              <div className="text-[10px] font-mono text-slate-500 uppercase">2. Average Queue Length (L<sub>q</sub>)</div>
              <div className="flex justify-between items-center">
                <div className="text-white font-mono text-lg">
                  L<sub>q</sub> = &rho;<sup>2</sup> / (1 - &rho;)
                </div>
                <div className="text-slate-400 text-xs">Expected vehicles waiting in line.</div>
              </div>
            </div>

            {/* Equation 3: Wq */}
            <div className="border border-slate-850 bg-slate-900/40 p-4 rounded-xl space-y-2">
              <div className="text-[10px] font-mono text-slate-500 uppercase">3. Average Waiting Time in Queue (W<sub>q</sub>)</div>
              <div className="flex justify-between items-center">
                <div className="text-white font-mono text-lg">
                  W<sub>q</sub> = &lambda; / (&mu;(&mu; - &lambda;))
                </div>
                <div className="text-slate-400 text-xs">Average queue wait time in hours.</div>
              </div>
            </div>

            {/* Equation 4: W */}
            <div className="border border-slate-850 bg-slate-900/40 p-4 rounded-xl space-y-2">
              <div className="text-[10px] font-mono text-slate-500 uppercase">4. Mean Time in System (W)</div>
              <div className="flex justify-between items-center">
                <div className="text-white font-mono text-lg">
                  W = 1 / (&mu; - &lambda;)
                </div>
                <div className="text-slate-400 text-xs">Total queue + service time.</div>
              </div>
            </div>
          </div>
        </div>

        {/* M/M/c Model */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">M/M/c</span>
            <h3 className="text-lg font-sans font-semibold text-white">Multi-Dispenser Model</h3>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            Covers modern petrol stations with multiple dispensers ($c &gt; 1$) operating from an integrated virtual queue.
          </p>

          <div className="space-y-5">
            {/* Equation 1: rho */}
            <div className="border border-slate-850 bg-slate-900/40 p-4 rounded-xl space-y-2">
              <div className="text-[10px] font-mono text-slate-500 uppercase">1. Server Utilization (&rho;)</div>
              <div className="flex justify-between items-center">
                <div className="text-white font-mono text-lg">&rho; = &lambda; / (c * &mu;)</div>
                <div className="text-slate-400 text-xs">Station-wide dispenser utilization. Stable if &rho; &lt; 1</div>
              </div>
            </div>

            {/* Equation 2: P0 */}
            <div className="border border-slate-850 bg-slate-900/40 p-4 rounded-xl space-y-2">
              <div className="text-[10px] font-mono text-slate-500 uppercase">2. Probability of Zero Vehicles (P<sub>0</sub>)</div>
              <div className="flex flex-col gap-1">
                <div className="text-white font-mono text-[13px] md:text-sm overflow-x-auto whitespace-nowrap">
                  P<sub>0</sub> = [ &Sigma; <sub>(n=0 to c-1)</sub> (&lambda;/&mu;)<sup>n</sup> / n! + (&lambda;/&mu;)<sup>c</sup> / (c! * (1-&rho;)) ]<sup>-1</sup>
                </div>
                <div className="text-slate-400 text-[10px]">Probability that station has zero current vehicles.</div>
              </div>
            </div>

            {/* Equation 3: Lq */}
            <div className="border border-slate-850 bg-slate-900/40 p-4 rounded-xl space-y-2">
              <div className="text-[10px] font-mono text-slate-500 uppercase">3. Average Queue Length (L<sub>q</sub>)</div>
              <div className="flex justify-between items-center">
                <div className="text-white font-mono text-sm overflow-x-auto md:text-md">
                  L<sub>q</sub> = [ P<sub>0</sub> * (&lambda;/&mu;)<sup>c</sup> * &rho; ] / [ c! * (1-&rho;)<sup>2</sup> ]
                </div>
                <div className="text-slate-400 text-xs">Empirical theoretical waiting line.</div>
              </div>
            </div>

            {/* Equation 4: Wq */}
            <div className="border border-slate-850 bg-slate-900/40 p-4 rounded-xl space-y-2">
              <div className="text-[10px] font-mono text-slate-500 uppercase">4. Average Waiting Time in Queue (W<sub>q</sub>)</div>
              <div className="flex justify-between items-center">
                <div className="text-white font-mono text-lg">
                  W<sub>q</sub> = L<sub>q</sub> / &lambda;
                </div>
                <div className="text-slate-400 text-xs">Total line duration in hours.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Desk Calculator */}
      <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-500/15 border border-blue-500/20 text-blue-400 rounded-xl">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-sans font-semibold text-white">Interactive Queue Theories Calculator</h3>
            <p className="text-slate-400 text-xs">Verify math equations live with custom variables</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Controls column */}
          <div className="space-y-5 bg-slate-900/50 p-5 rounded-2xl border border-slate-850">
            <h4 className="text-sm font-sans font-semibold text-white uppercase tracking-wider text-slate-400">Inputs</h4>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Arrival Rate (&lambda;) / hr</span>
                  <span className="text-blue-400 font-bold">{calcLambda} / hr</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="40"
                  value={calcLambda}
                  onChange={(e) => setCalcLambda(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Service Rate per Pump (&mu;) / hr</span>
                  <span className="text-emerald-400 font-bold">{calcMu} / hr</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="15"
                  value={calcMu}
                  onChange={(e) => setCalcMu(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <p className="text-[10px] text-slate-500">Average fueling speed = {Math.round(60 / calcMu)} mins/vehicle</p>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Dispensers Count (c)</span>
                  <span className="text-amber-400 font-bold">{calcC} dispensers</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={calcC}
                  onChange={(e) => setCalcC(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Results column 1: MM1 stats */}
          <div className="bg-slate-900/30 p-5 rounded-2xl border border-slate-850 flex flex-col justify-between">
            <div>
              <div className="justify-between flex items-center mb-4">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">M/M/1 Single Server Output</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                  mm1Result.isStable 
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                    : "bg-red-500/10 border-red-500/20 text-red-400"
                }`}>
                  {mm1Result.isStable ? "STABLE" : "OVERLOADED"}
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 text-xs">
                  <span className="text-slate-400">Utilization (&rho;)</span>
                  <span className={`font-mono font-semibold ${mm1Result.rho >= 1 ? "text-red-400" : "text-white"}`}>
                    {Math.round(mm1Result.rho * 100)}%
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 text-xs font-mono">
                  <span className="text-slate-400">Idle Chance (P<sub>0</sub>)</span>
                  <span className="text-white font-semibold">
                    {mm1Result.isStable ? `${Math.round(mm1Result.p0 * 100)}%` : "0%"}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 text-xs font-mono">
                  <span className="text-slate-400">Avg Vehicles in Line (L<sub>q</sub>)</span>
                  <span className="text-white font-semibold">
                    {mm1Result.isStable ? mm1Result.Lq.toFixed(2) : "Infinite (&infin;)"}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 text-xs font-mono">
                  <span className="text-slate-400">Avg Vehicles in Pump (L)</span>
                  <span className="text-white font-semibold">
                    {mm1Result.isStable ? mm1Result.L.toFixed(2) : "Infinite (&infin;)"}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 text-xs font-mono">
                  <span className="text-slate-400">Avg Line Wait Time (W<sub>q</sub>)</span>
                  <span className="text-white font-semibold font-sans">
                    {mm1Result.isStable ? `${mm1Result.Wq.toFixed(1)} mins` : "Infinite (&infin;)"}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 mt-4 leading-relaxed">
              *M/M/1 processes assumes all {calcLambda} cars/hour route exclusively into a single dispenser queue.
            </p>
          </div>

          {/* Results column 2: MMC stats */}
          <div className="bg-slate-900/30 p-5 rounded-2xl border border-slate-850 flex flex-col justify-between">
            <div>
              <div className="justify-between flex items-center mb-4">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">M/M/c Multi Server Output (c={calcC})</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                  mmcResult.isStable 
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                    : "bg-red-500/10 border-red-500/20 text-red-400"
                }`}>
                  {mmcResult.isStable ? "STABLE" : "OVERLOADED"}
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 text-xs">
                  <span className="text-slate-400">Station Utilization (&rho;)</span>
                  <span className={`font-mono font-semibold ${mmcResult.rho >= 1 ? "text-red-400" : "text-white"}`}>
                    {Math.round(mmcResult.rho * 100)}%
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 text-xs font-mono">
                  <span className="text-slate-400">All Pumps Idle Chance (P<sub>0</sub>)</span>
                  <span className="text-white font-semibold">
                    {mmcResult.isStable ? `${Math.round(mmcResult.p0 * 100)}%` : "0%"}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 text-xs font-mono">
                  <span className="text-slate-400">Avg Vehicles in Line (L<sub>q</sub>)</span>
                  <span className="text-white font-semibold">
                    {mmcResult.isStable ? mmcResult.Lq.toFixed(2) : "Infinite (&infin;)"}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-800/60 text-xs font-mono">
                  <span className="text-slate-400">Avg Vehicles in Pump (L)</span>
                  <span className="text-white font-semibold">
                    {mmcResult.isStable ? mmcResult.L.toFixed(2) : "Infinite (&infin;)"}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 text-xs font-mono">
                  <span className="text-slate-400">Avg Line Wait Time (W<sub>q</sub>)</span>
                  <span className="text-white font-semibold font-sans">
                    {mmcResult.isStable ? `${mmcResult.Wq.toFixed(1)} mins` : "Infinite (&infin;)"}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 p-2.5 bg-slate-900 border border-slate-850 rounded-xl text-[10px] text-slate-400 flex items-center gap-2">
              <Award className="h-4 w-4 text-emerald-400 flex-shrink-0" />
              <span>
                By matching dynamic arrivals with {calcC} parallel servers, queue wait drops from{" "}
                <span className="text-white font-semibold">
                  {mm1Result.isStable ? `${mm1Result.Wq.toFixed(1)}m` : "overloaded"}
                </span>{" "}
                to <span className="text-emerald-400 font-semibold">{mmcResult.isStable ? `${mmcResult.Wq.toFixed(1)}m` : "overloaded"}</span>!
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
