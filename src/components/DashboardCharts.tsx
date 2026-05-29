import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  Cell,
  LineChart,
  Line,
  PieChart,
  Pie
} from "recharts";
import { HistoricalDataPoint, Dispenser, TimeOfDay } from "../types";
import { BarChart3, TrendingUp, DollarSign, Zap } from "lucide-react";
import { DEFAULT_LAMBDA_PRESETS } from "../queueEngine";

interface DashboardChartsProps {
  history: HistoricalDataPoint[];
  dispensers: Dispenser[];
  totalServed: number;
  revenue: number;
  currentQueue: number;
}

export default function DashboardCharts({
  history,
  dispensers,
  totalServed,
  revenue,
  currentQueue,
}: DashboardChartsProps) {
  // Safe default datasets if history is empty
  const chartData = history.length > 0 
    ? history 
    : [
        { tick: 0, timeLabel: "00:00", queueLength: 0, averageWaitTime: 0, dispenserUtilization: 0, revenue: 0 },
        { tick: 10, timeLabel: "00:05", queueLength: 1, averageWaitTime: 1.2, dispenserUtilization: 20, revenue: 15 },
        { tick: 20, timeLabel: "00:10", queueLength: 2, averageWaitTime: 2.5, dispenserUtilization: 45, revenue: 45 },
        { tick: 30, timeLabel: "00:15", queueLength: 1, averageWaitTime: 2.1, dispenserUtilization: 60, revenue: 80 }
      ];

  // Map presets to a simple bar chart dataset
  const presetsData = (Object.keys(DEFAULT_LAMBDA_PRESETS) as TimeOfDay[]).map(key => ({
    name: key,
    lambda: DEFAULT_LAMBDA_PRESETS[key],
    fill: key === "Morning" ? "#3b82f6" : key === "Afternoon" ? "#10b981" : key === "Evening Rush" ? "#f59e0b" : "#8b5cf6"
  }));

  // Map dispensers to chart data
  const dispenserData = dispensers.map((d, idx) => ({
    name: d.name || `P-${d.id}`,
    fuelSold: Math.round(d.totalFuelSold),
    busyTime: d.totalBusyTime,
    served: d.totalServed,
    efficiency: d.efficiency * 100
  }));

  // Formatter utilities
  const formatCurrency = (val: number) => `$${val.toLocaleString(undefined, { maximumFractionDigits: 1 })}`;

  return (
    <div id="analytics-view" className="space-y-8">
      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center mb-2 text-slate-400">
            <span className="text-xs uppercase tracking-wider font-semibold">Total Revenue</span>
            <DollarSign className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{formatCurrency(revenue)}</div>
          <p className="text-[10px] text-slate-500 mt-1">Simulated fuel sales</p>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center mb-2 text-slate-400">
            <span className="text-xs uppercase tracking-wider font-semibold">Vehicles Served</span>
            <TrendingUp className="h-4 w-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{totalServed}</div>
          <p className="text-[10px] text-slate-500 mt-1">Throughput completed</p>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center mb-2 text-slate-400">
            <span className="text-xs uppercase tracking-wider font-semibold">Current Queue</span>
            <BarChart3 className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{currentQueue}</div>
          <p className="text-[10px] text-slate-500 mt-1">Cars presently waiting</p>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center mb-2 text-slate-400">
            <span className="text-xs uppercase tracking-wider font-semibold">Fueling Station Power</span>
            <Zap className="h-4 w-4 text-violet-400" />
          </div>
          <div className="text-2xl font-semibold text-white">c = {dispensers.length} Pumps</div>
          <p className="text-[10px] text-slate-500 mt-1">Parallel server capacity</p>
        </div>
      </div>

      {/* Main Charts Row 1: Queue over Time and Wait Curves */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1: Queue Length vs Time */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div>
            <h4 className="text-sm font-sans font-semibold text-slate-200 uppercase tracking-wider">Queue Length Timeline</h4>
            <p className="text-[11px] text-slate-500">Fluctuations in vehicles waiting in queue throughout simulation ticks</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorQueue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="timeLabel" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }}
                  labelStyle={{ color: "#94a3b8", fontSize: "11px", fontFamily: "monospace" }}
                  itemStyle={{ color: "#f59e0b", fontSize: "12px" }}
                />
                <Area type="monotone" dataKey="queueLength" name="Queue Cars" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorQueue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Wait time curves */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div>
            <h4 className="text-sm font-sans font-semibold text-slate-200 uppercase tracking-wider">Average Waiting Time Curve</h4>
            <p className="text-[11px] text-slate-500">Cumulative average wait time experienced by completed vehicles (mins)</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="timeLabel" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }}
                  labelStyle={{ color: "#94a3b8", fontSize: "11px", fontFamily: "monospace" }}
                  itemStyle={{ color: "#3b82f6", fontSize: "12px" }}
                />
                <Line type="monotone" dataKey="averageWaitTime" name="Mean Wait (mins)" stroke="#3b82f6" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Charts Row 2: Profiles and Pump Efficiency */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 3: Peak traffic preset comparisons */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div>
            <h4 className="text-sm font-sans font-semibold text-slate-200 uppercase tracking-wider">Time Profiles Presets (&lambda; comparison)</h4>
            <p className="text-[11px] text-slate-500">Comparative arrival parameters governing dynamic rush behaviors</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={presetsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }}
                  labelClassName="text-slate-400 font-bold"
                  itemStyle={{ fontSize: "12px", color: "#ffffff" }}
                />
                <Bar dataKey="lambda" name="Cars / hour (&lambda;)" radius={[6, 6, 0, 0]}>
                  {presetsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Pump sales distributions */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div>
            <h4 className="text-sm font-sans font-semibold text-slate-200 uppercase tracking-wider">Dispenser Throughput comparison</h4>
            <p className="text-[11px] text-slate-500 font-sans">Accumulated fuel sales per parallel pump dispenser (Gallons)</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {dispenserData.length > 0 ? (
                <BarChart data={dispenserData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }}
                    labelClassName="text-slate-300 font-mono"
                    itemStyle={{ color: "#10b981", fontSize: "12px" }}
                  />
                  <Bar dataKey="fuelSold" name="Fuel Pumped (Gals)" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">
                  No dispenser throughput logged yet. Launch simulation first.
                </div>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
