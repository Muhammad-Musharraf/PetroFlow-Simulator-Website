import { TheoreticalMetrics, SimulationConfig, TimeOfDay } from "./types";

/**
 * Calculates standard factorial of a number
 */
export function factorial(n: number): number {
  if (n <= 1) return 1;
  let res = 1;
  for (let i = 2; i <= n; i++) {
    res *= i;
  }
  return res;
}

/**
 * Default arrival rates based on prompt:
 * Dynamic Arrival Rates:
 * Morning: λ = 5
 * Afternoon: λ = 10
 * Evening: λ = 20
 * Night: λ = 4
 */
export const DEFAULT_LAMBDA_PRESETS: Record<TimeOfDay, number> = {
  "Morning": 5,
  "Afternoon": 10,
  "Evening Rush": 20,
  "Night": 4,
};

/**
 * Calculates theoretical metrics for M/M/c queueing system
 * where:
 * c = number of servers
 * lambda = arrival rate (customers/hour)
 * mu = service rate (customers/hour per server)
 */
export function calculateTheoreticalMetrics(
  lambda: number,
  mu: number,
  c: number
): TheoreticalMetrics {
  const a = lambda / mu; // offered load (intensity)
  const rho = lambda / (c * mu); // utilization factor

  const isStable = rho < 1;

  if (rho <= 0) {
    return {
      rho: 0,
      p0: 1,
      Lq: 0,
      L: 0,
      Wq: 0,
      W: 0,
      throughput: 0,
      isStable: true,
    };
  }

  // If system is unstable, queue grew to infinity
  if (!isStable) {
    return {
      rho,
      p0: 0,
      Lq: Infinity,
      L: Infinity,
      Wq: Infinity,
      W: Infinity,
      throughput: c * mu,
      isStable: false,
    };
  }

  // Standard M/M/c calculation
  // Calculate P0 (probability of 0 customers in system)
  let sum = 0;
  for (let n = 0; n < c; n++) {
    sum += Math.pow(a, n) / factorial(n);
  }
  
  const p0Part2 = Math.pow(a, c) / (factorial(c) * (1 - rho));
  const p0 = 1 / (sum + p0Part2);

  // Calculate Lq (average queue length)
  const numeratorLq = p0 * Math.pow(a, c) * rho;
  const denominatorLq = factorial(c) * Math.pow(1 - rho, 2);
  const Lq = numeratorLq / denominatorLq;

  // L (average number of customers in system)
  const L = Lq + a;

  // Wq (average waiting time in queue in hours) - Little's Law
  const WqHours = Lq / lambda;
  const WqMins = WqHours * 60;

  // W (average time in system in hours)
  const WHours = WqHours + 1 / mu;
  const WMins = WHours * 60;

  // Throughput
  const throughput = lambda;

  return {
    rho,
    p0,
    Lq,
    L,
    Wq: WqMins,
    W: WMins,
    throughput,
    isStable,
  };
}

/**
 * Calculates theoretical metrics for M/M/1 system (special case c=1)
 */
export function calculateMM1Metrics(lambda: number, mu: number): TheoreticalMetrics {
  const rho = lambda / mu;
  const isStable = rho < 1;

  if (rho <= 0) {
    return {
      rho: 0,
      p0: 1,
      Lq: 0,
      L: 0,
      Wq: 0,
      W: 0,
      throughput: 0,
      isStable: true,
    };
  }

  if (!isStable) {
    return {
      rho,
      p0: 0,
      Lq: Infinity,
      L: Infinity,
      Wq: Infinity,
      W: Infinity,
      throughput: mu,
      isStable: false,
    };
  }

  const p0 = 1 - rho;
  const L = rho / (1 - rho);
  const Lq = (rho * rho) / (1 - rho);
  
  const WHours = 1 / (mu - lambda);
  const WMins = WHours * 60;

  const WqHours = rho / (mu - lambda);
  const WqMins = WqHours * 60;

  return {
    rho,
    p0,
    Lq,
    L,
    Wq: WqMins,
    W: WMins,
    throughput: lambda,
    isStable,
  };
}
