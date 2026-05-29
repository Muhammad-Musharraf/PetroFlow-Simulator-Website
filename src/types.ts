/**
 * Shared Type Definitions for the Petrol Pump Queue Simulation
 */

export type TimeOfDay = "Morning" | "Afternoon" | "Evening Rush" | "Night";

export type VehicleType = "Car" | "Motorbike" | "Diesel Truck";

export interface Vehicle {
  id: string;
  type: VehicleType;
  arrivalTime: number; // ticks
  serviceStartTime: number | null; // ticks
  serviceDuration: number; // ticks
  servedAt: number | null; // ticks
  fuelRequired: number; // gallons
  fuelType: "Petrol" | "Diesel";
  isVIP: boolean;
  status: "waiting" | "serving" | "served";
}

export interface Dispenser {
  id: number;
  name: string;
  status: "Idle" | "Busy" | "Maintenance";
  fuelType: "Petrol" | "Diesel" | "All";
  isVIPOnly: boolean;
  currentVehicleId: string | null;
  totalBusyTime: number; // ticks
  totalServed: number;
  totalFuelSold: number; // gallons
  efficiency: number; // multiplier
}

export interface SimulationConfig {
  lambda: number; // Mean arrival rate (vehicles/hour)
  mu: number; // Mean service rate per dispenser (vehicles/hour)
  c: number; // Number of active dispensers (servers)
  timeOfDay: TimeOfDay;
  speed: number; // Simulation speed factor (1x, 2x, 5x, 10x)
  separateQueues: boolean; // separate lanes for Petrol/Diesel/Bikes
  vipEnabled: boolean; // Priority VIP bypass lane
  fuelPricePetrol: number; // price per gallon
  fuelPriceDiesel: number; // price per gallon
}

export interface QueueSystemMetrics {
  ticks: number;
  totalServed: number;
  totalArrivals: number;
  currentQueueLength: number;
  maxQueueLength: number;
  cumulativeWaitTime: number; // in tick-equivalent minutes
  averageWaitTimeSim: number; // empirical average from served vehicles
  averageQueueLengthSim: number; // empirical time-average
  fuelSalesRevenue: number; // in USD
  activeDispensersCount: number;
  idlePercentage: number;
}

export interface TheoreticalMetrics {
  rho: number; // Utilization factor
  p0: number; // Prob of 0 customers in system
  Lq: number; // Average queue length
  L: number; // Average number of customers in system
  Wq: number; // Average waiting time in queue (mins)
  W: number; // Average time in system (mins)
  throughput: number; // Served per hour
  isStable: boolean; // rho < 1
}

export interface HistoricalDataPoint {
  tick: number;
  timeLabel: string;
  queueLength: number;
  averageWaitTime: number;
  dispenserUtilization: number;
  revenue: number;
}

export interface AiRecommendationReport {
  peakHourAnalysis: string;
  demandForecast: string;
  staffingOptimization: string;
  layoutStrategy: string;
  optimalDispenserCount: number;
  technicalRecommendations: string[];
}
