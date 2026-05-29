import { motion } from "motion/react";
import { BookOpen, Codepen, Activity, Award } from "lucide-react";

export default function AboutSection() {
  return (
    <div id="about-view" className="space-y-12">
      {/* Header */}
      <div className="space-y-4 max-w-2xl">
        <h2 className="text-3xl font-sans font-bold tracking-tight text-white">
          About the Smart Petrol Queue Project
        </h2>
        <p className="text-slate-400 text-sm leading-relaxed">
          This system stands at the intersection of Mathematical Operations Research, Object-Oriented Software Design (OOD), and discrete event simulation modeling.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Academic Queue Theory Column */}
        <div className="space-y-6">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-sans font-semibold text-white">Queueing Theory & Kendall's Notation</h3>
            </div>
            
            <p className="text-slate-300 text-sm leading-relaxed">
              Standard operations are classified using David G. Kendall's notation: <strong>A/B/c/K/m/Z</strong>. In our system, we focus on <strong>M/M/c</strong> structures:
            </p>

            <ul className="space-y-3 text-slate-400 text-xs">
              <li className="flex gap-2">
                <span className="text-emerald-400 font-bold">M (Markovian Arrivals):</span>
                <span>Vehicles arrive according to a Poisson process with a mean arrival rate ($\lambda$). Arrivals are random and independent.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-emerald-400 font-bold">M (Markovian Service):</span>
                <span>Fuel dispensing service times follow an exponential distribution with a mean service rate ($\mu$) per pump.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-emerald-400 font-bold">c (Multiple Parallel Servers):</span>
                <span>Up to 10 fuel dispensers operate in parallel from a single primary queue or separate lines, accelerating vehicle processing.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-emerald-400 font-bold">Infinite Capacity & Population:</span>
                <span>The system assumes an infinite queue buffer size ($K = \infty$) and infinite pool of potential travelers ($m = \infty$).</span>
              </li>
            </ul>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
                <Activity className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-sans font-semibold text-white">Why M/M/c Matters for Petrol Pumps</h3>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              Petrol pumps face highly variable dynamic demand. When petrol station managers add dispensers, they don't just reduce mean waiting times linearly; they compress tail wait durations exponentially. This system demonstrates:
            </p>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-805 text-slate-400">
                <span className="text-white font-semibold block mb-1">Queue Congestion threshold</span>
                When &rho; = &lambda; / (c * &mu;) &ge; 1, the pump can never empty, and waiting times spiral to infinity.
              </div>
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-805 text-slate-400">
                <span className="text-white font-semibold block mb-1">Erlang-C probability</span>
                The probability a vehicle must wait in queue, used worldwide in telecom, hospital triage, and highway rest areas.
              </div>
            </div>
          </div>
        </div>

        {/* DSA + OOP Column */}
        <div className="space-y-6">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
                <Codepen className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-sans font-semibold text-white">DSA: Data Structures & Algorithms</h3>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              In computers, queues are implemented using standard or extended linear data structures:
            </p>
            <ul className="space-y-3.5 text-slate-400 text-sm">
              <li className="flex gap-2.5">
                <div className="font-mono text-amber-400 font-semibold text-xs border border-amber-500/10 px-1.5 py-0.5 rounded bg-amber-500/5 h-fit">Queue (FIFO)</div>
                <span className="text-xs">First-In-First-Out access ensures that older vehicles get served first. Models standard fair operations.</span>
              </li>
              <li className="flex gap-2.5">
                <div className="font-mono text-amber-400 font-semibold text-xs border border-amber-500/10 px-1.5 py-0.5 rounded bg-amber-500/5 h-fit">Double-ended Queue (Deque)</div>
                <span className="text-xs">Allows vehicle insertions from both ends. Used here for VIP dynamic lane priority overrides.</span>
              </li>
              <li className="flex gap-2.5">
                <div className="font-mono text-amber-400 font-semibold text-xs border border-amber-500/10 px-1.5 py-0.5 rounded bg-amber-500/5 h-fit">Priority Queue (PQ)</div>
                <span className="text-xs">Selects vehicles with higher priority weighting (e.g. VIP express drivers) regardless of arrival timing.</span>
              </li>
            </ul>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400">
                <Award className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-sans font-semibold text-white">OOP: Object-Oriented Modeling</h3>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              We leverage OOP principles to map real elements to physical code:
            </p>
            <div className="space-y-3.5 text-xs text-slate-400">
              <div>
                <strong className="text-slate-200">Vehicle Instance: </strong>
                Encapsulates identity (ID), fuel needs (gallons, petrol/diesel), and timers (arrival, start service, served, and waiting calculations).
              </div>
              <div>
                <strong className="text-slate-200">Dispenser Instance (Server): </strong>
                Tracks current busy vehicle state, historical fuel throughput, busy uptime logs, and pump performance multiplier multipliers.
              </div>
              <div>
                <strong className="text-slate-200">Simulation Controller (Engine): </strong>
                Coordinates state intervals, dynamic arrivals, assignment to idle servers, and updates the historical metric caches.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
