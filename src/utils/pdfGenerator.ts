import { jsPDF } from "jspdf";
import { SimulationConfig, QueueSystemMetrics, Dispenser } from "../types";
import { calculateTheoreticalMetrics, calculateMM1Metrics } from "../queueEngine";

export function generatePdfReport(
  config: SimulationConfig,
  metrics: QueueSystemMetrics,
  dispensers: Dispenser[],
  operatorEmail: string = "muhammadmusharraf868@gmail.com"
) {
  // Initialize standard Letter portrait PDF
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "letter" });
  
  // Total dimensions for Letter: 215.9mm wide x 279.4mm high
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);

  // Secondary/Primary Color Palette: Slate, Deep Blue, Emerald, Charcoal
  const colors = {
    primaryBg: [15, 23, 42],      // Slate 900
    accentBlue: [59, 130, 246],    // Blue 500
    accentEmerald: [16, 185, 129], // Emerald 500
    textDark: [30, 41, 59],         // Slate 800
    textMuted: [100, 116, 139],    // Slate 500
    borderLight: [226, 232, 240],  // Slate 200
    cardBg: [248, 250, 252],       // Slate 50
  };

  // ----------------------------------------------------
  // PAGE 1: TITLE BANNER, META, INPUT CONFIG & LIVE DASHBOARD Metrics
  // ----------------------------------------------------

  // 1. Dark Slate Premium Header Banner
  doc.setFillColor(colors.primaryBg[0], colors.primaryBg[1], colors.primaryBg[2]);
  doc.rect(0, 0, pageWidth, 42, "F");

  // Title on Header
  doc.setTextColor(255, 255, 255);
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(20);
  doc.text("PETROFLOW QUEUE QUANTUM", margin, 18);
  
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(191, 219, 254); // Blue 200
  doc.text("M/M/c Operations Queue Simulation & Engineering Diagnostics Report", margin, 24);

  // Underline Accent on Header
  doc.setFillColor(colors.accentBlue[0], colors.accentBlue[1], colors.accentBlue[2]);
  doc.rect(margin, 28, 45, 1.5, "F");

  // Document metadata right pane inside header
  doc.setTextColor(226, 232, 240);
  doc.setFontSize(8);
  doc.setFont("Helvetica", "bold");
  doc.text("GENERATED DATE:", pageWidth - 85, 16);
  doc.setFont("Helvetica", "normal");
  doc.text(new Date().toLocaleTimeString() + " " + new Date().toLocaleDateString(), pageWidth - 50, 16);

  doc.setFont("Helvetica", "bold");
  doc.text("STATION OPERATOR:", pageWidth - 85, 21);
  doc.setFont("Helvetica", "normal");
  doc.text(operatorEmail.slice(0, 26), pageWidth - 50, 21);

  doc.setFont("Helvetica", "bold");
  doc.text("SECURITY CODE:", pageWidth - 85, 26);
  doc.setFont("Helvetica", "normal");
  doc.text("SEC-MMc-" + Math.floor(100000 + Math.random() * 900000), pageWidth - 50, 26);

  let currentY = 54;

  // 2. Executive Summary Block
  doc.setTextColor(colors.primaryBg[0], colors.primaryBg[1], colors.primaryBg[2]);
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(13);
  doc.text("1. Executive Summary", margin, currentY);
  currentY += 5;

  doc.setFont("Helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
  
  const execSummaryText = `This diagnostics brief presents a comprehensive queuing analysis generated directly from active simulation data of the PetroFlow station. The system models vehicle arrivals and dispenser interactions utilizing the classic Kendall M/M/c framework, where c represents the parallel fuel dispensers. During this active session, we captured performance metrics across ${metrics.ticks} operational evaluation units (ticks). This documentation enables station planners to validate system stability, diagnose heavy bottlenecks, optimize queue configuration parameters, and align staff deployment with empirical data.`;
  const splitSummary = doc.splitTextToSize(execSummaryText, contentWidth);
  doc.text(splitSummary, margin, currentY);
  currentY += (splitSummary.length * 4) + 6;

  // 3. active simulation parameters section
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(colors.primaryBg[0], colors.primaryBg[1], colors.primaryBg[2]);
  doc.text("2. Active Queue Inputs Configuration", margin, currentY);
  currentY += 5;

  // Render Table of Configuration parameters
  doc.setFillColor(colors.cardBg[0], colors.cardBg[1], colors.cardBg[2]);
  doc.setDrawColor(colors.borderLight[0], colors.borderLight[1], colors.borderLight[2]);
  doc.rect(margin, currentY, contentWidth, 38, "FD");

  // Grid headers
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, currentY, contentWidth, 7, "F");
  
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(colors.primaryBg[0], colors.primaryBg[1], colors.primaryBg[2]);
  doc.text("Simulation Input Parameter", margin + 4, currentY + 5);
  doc.text("Configured Operational Value", margin + 110, currentY + 5);
  currentY += 7;

  // Items
  const tableRows = [
    { label: "Arrival Rate Limit (lambda)", val: `${config.lambda} vehicles / hour` },
    { label: "Individual Server Rate per Pump (mu)", val: `${config.mu} vehicles serviced / hour` },
    { label: "Pumps Station Capacities (c)", val: `${config.c} parallel fuel dispensers` },
    { label: "VIP Priority Bypass Line", val: config.vipEnabled ? "ENABLED (VIP Traffic priority rules active)" : "DISABLED" },
    { label: "Queue Pipeline Configuration", val: config.separateQueues ? "SEPARATE (Individual lanes per pump)" : "UNIFIED (Single snake-queue to first idle dispenser)" }
  ];

  doc.setFont("Helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);

  tableRows.forEach((r, idx) => {
    // Horizontal splitter line
    doc.setDrawColor(241, 245, 249);
    doc.line(margin, currentY + 6, margin + contentWidth, currentY + 6);
    
    doc.text(r.label, margin + 4, currentY + 4);
    doc.setFont("Helvetica", "bold");
    doc.text(r.val, margin + 110, currentY + 4);
    doc.setFont("Helvetica", "normal");
    
    currentY += 6;
  });
  currentY += 8;

  // 4. Live Simulation Performance Dashboard Section
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(colors.primaryBg[0], colors.primaryBg[1], colors.primaryBg[2]);
  doc.text("3. Live Metrics Analytics Dashboard", margin, currentY);
  currentY += 5;

  // Metric grid blocks: 3 columns
  const colW = contentWidth / 3;
  const cardH = 22;

  // Dashboard Block Row: Left Card (Sales)
  doc.setFillColor(240, 253, 250); // Emerald light fill
  doc.setDrawColor(colors.accentEmerald[0], colors.accentEmerald[1], colors.accentEmerald[2]);
  doc.rect(margin, currentY, colW - 3, cardH, "FD");

  doc.setFont("Helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(colors.accentEmerald[0], colors.accentEmerald[1], colors.accentEmerald[2]);
  doc.text("ACCUMULATED SALES REVENUE", margin + 4, currentY + 5);
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(colors.primaryBg[0], colors.primaryBg[1], colors.primaryBg[2]);
  doc.text(`$${metrics.fuelSalesRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, margin + 4, currentY + 14);
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(colors.textMuted[0], colors.textMuted[1], colors.textMuted[2]);
  doc.text("USD simulated fuel receipts", margin + 4, currentY + 19);

  // Middle Card (Queue backlog)
  doc.setFillColor(254, 253, 237); // Amber light fill
  doc.setDrawColor(245, 158, 11);   // Amber 500
  doc.rect(margin + colW, currentY, colW - 3, cardH, "FD");

  doc.setFont("Helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(217, 119, 6);
  doc.text("MAX QUEUE BACKLOG", margin + colW + 4, currentY + 5);
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(colors.primaryBg[0], colors.primaryBg[1], colors.primaryBg[2]);
  doc.text(`${metrics.maxQueueLength} vehicles`, margin + colW + 4, currentY + 14);
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(colors.textMuted[0], colors.textMuted[1], colors.textMuted[2]);
  doc.text(`Presently waiting: ${metrics.currentQueueLength} cars`, margin + colW + 4, currentY + 19);

  // Right Card (Avg waiting time)
  doc.setFillColor(239, 246, 255); // Blue light fill
  doc.setDrawColor(colors.accentBlue[0], colors.accentBlue[1], colors.accentBlue[2]);
  doc.rect(margin + (colW * 2), currentY, colW, cardH, "FD");

  doc.setFont("Helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(colors.accentBlue[0], colors.accentBlue[1], colors.accentBlue[2]);
  doc.text("AVERAGE CUSTOMER WAIT TIME", margin + (colW * 2) + 4, currentY + 5);
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(colors.primaryBg[0], colors.primaryBg[1], colors.primaryBg[2]);
  doc.text(`${metrics.averageWaitTimeSim.toFixed(2)} mins`, margin + (colW * 2) + 4, currentY + 14);
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(colors.textMuted[0], colors.textMuted[1], colors.textMuted[2]);
  doc.text(`Throughput: ${metrics.totalServed} vehicles served`, margin + (colW * 2) + 4, currentY + 19);

  currentY += cardH + 7;

  // Add more insights below metrics
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
  const secondaryInsight = `A summary calculation indicates that out of ${metrics.totalArrivals} total dynamic vehicle arrivals, ${metrics.totalServed} have been successfully pumped and processed (${((metrics.totalServed / (metrics.totalArrivals || 1)) * 100).toFixed(1)}% full pipeline efficiency). The active dispensers average a cumulative idle score of ${metrics.idlePercentage.toFixed(1)}%.`;
  doc.text(secondaryInsight, margin, currentY);

  // Page 1 Footer stamp
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(colors.textMuted[0], colors.textMuted[1], colors.textMuted[2]);
  doc.text("PETROFLOW REPORT CENTER | CONFIDENTIAL BUSINESS SIMULATION SUMMARY", margin, pageHeight - 12);
  doc.text("PAGE 1 of 2", pageWidth - margin - 15, pageHeight - 12);

  // ----------------------------------------------------
  // PAGE 2: THEORY COMPARISONS, DETAILED DISPENSER ANALYSIS & REC PLAN
  // ----------------------------------------------------
  doc.addPage();

  // Dark slate mini banner for Page 2
  doc.setFillColor(colors.primaryBg[0], colors.primaryBg[1], colors.primaryBg[2]);
  doc.rect(0, 0, pageWidth, 20, "F");
  
  doc.setTextColor(255, 255, 255);
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(11);
  doc.text("ENGINEERING DIAGNOSTICS BRIEF - FLUID PIPELINE SYSTEMS", margin, 12);

  currentY = 32;

  // 1. Queue Theory and Comparisons Section (Calculated via formulas)
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(colors.primaryBg[0], colors.primaryBg[1], colors.primaryBg[2]);
  doc.text("4. Operational Bottleneck & M/M/c Kendall Mathematical Theory Comparison", margin, currentY);
  currentY += 5;

  const theory = config.c === 1 
    ? calculateMM1Metrics(config.lambda, config.mu) 
    : calculateTheoreticalMetrics(config.lambda, config.mu, config.c);

  doc.setFont("Helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
  
  const theoryIntroText = `By comparing real-time empirical values with theoretical M/M/c steady-state calculations, we audit discrepancies caused by transient queues or specific configuration toggles (like VIP priority or divided lanes):`;
  doc.text(theoryIntroText, margin, currentY);
  currentY += 5;

  // Comparison Grid table
  doc.setDrawColor(colors.borderLight[0], colors.borderLight[1], colors.borderLight[2]);
  doc.setFillColor(colors.cardBg[0], colors.cardBg[1], colors.cardBg[2]);
  doc.rect(margin, currentY, contentWidth, 34, "FD");

  doc.setFillColor(241, 245, 249);
  doc.rect(margin, currentY, contentWidth, 6, "F");

  doc.setFont("Helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("Stochastic Metric Symbol", margin + 4, currentY + 4.5);
  doc.text("Mathematical Theory Value", margin + 64, currentY + 4.5);
  doc.text("Empirical Live Log Value", margin + 120, currentY + 4.5);
  currentY += 6;

  // Rows of data
  const theoryRows = [
    { label: "Pump Capacity Utilization Factor (rho)", theory: isFinite(theory.rho) ? `${(theory.rho * 100).toFixed(1)}%` : "Infinite", empirical: `${(100 - metrics.idlePercentage).toFixed(1)}%` },
    { label: "Average Waiting Queue Size (Lq)", theory: isFinite(theory.Lq) ? `${theory.Lq.toFixed(2)} cars` : "Infinity", empirical: `${metrics.averageQueueLengthSim.toFixed(2)} cars` },
    { label: "Expected Waiting Time in Line (Wq)", theory: isFinite(theory.Wq) ? `${theory.Wq.toFixed(2)} mins` : "Undetermined", empirical: `${metrics.averageWaitTimeSim.toFixed(2)} mins` },
    { label: "Station Stability Condition", theory: theory.isStable ? "STABLE SYSTEM" : "CRITICALLY UNSTABLE", empirical: metrics.currentQueueLength > 10 ? "CONGESTED" : "HEALTHY" }
  ];

  doc.setFont("Helvetica", "normal");
  doc.setFontSize(8);

  theoryRows.forEach((tr, index) => {
    doc.setDrawColor(241, 245, 249);
    doc.line(margin, currentY + 5.5, margin + contentWidth, currentY + 5.5);

    doc.text(tr.label, margin + 4, currentY + 4);
    doc.text(tr.theory, margin + 64, currentY + 4);
    doc.setFont("Helvetica", "bold");
    if (tr.empirical.includes("CONGESTED") || tr.empirical.includes("UNSTABLE") || tr.theory.includes("Infinite")) {
      doc.setTextColor(220, 38, 38); // red
    } else {
      doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
    }
    doc.text(tr.empirical, margin + 120, currentY + 4);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
    currentY += 5.5;
  });
  currentY += 8;

  // 2. Individual Dispenser Analysis Table
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(colors.primaryBg[0], colors.primaryBg[1], colors.primaryBg[2]);
  doc.text("5. Active Fuel Dispenser Performance Diagnostics", margin, currentY);
  currentY += 5;

  doc.setDrawColor(colors.borderLight[0], colors.borderLight[1], colors.borderLight[2]);
  doc.setFillColor(colors.cardBg[0], colors.cardBg[1], colors.cardBg[2]);
  
  const tblHeight = 7 + (dispensers.length * 5.5);
  doc.rect(margin, currentY, contentWidth, tblHeight, "FD");

  // Headers
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, currentY, contentWidth, 6, "F");
  
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(colors.primaryBg[0], colors.primaryBg[1], colors.primaryBg[2]);
  doc.text("ID / Pump Name", margin + 4, currentY + 4.5);
  doc.text("Configuration", margin + 44, currentY + 4.5);
  doc.text("Busy Time (Ticks)", margin + 74, currentY + 4.5);
  doc.text("Vehicles Pumped", margin + 114, currentY + 4.5);
  doc.text("Accumulated Fuel Sold", margin + 144, currentY + 4.5);
  currentY += 6;

  doc.setFont("Helvetica", "normal");
  dispensers.forEach((d) => {
    doc.setDrawColor(241, 245, 249);
    doc.line(margin, currentY + 5.5, margin + contentWidth, currentY + 5.5);

    doc.text(d.name || `Pump #${d.id}`, margin + 4, currentY + 4);
    doc.text(`${d.fuelType} ${d.isVIPOnly ? "(VIP)" : ""}`, margin + 44, currentY + 4);
    doc.text(`${d.totalBusyTime} ticks`, margin + 74, currentY + 4);
    doc.text(`${d.totalServed} vehicles`, margin + 114, currentY + 4);
    doc.setFont("Helvetica", "bold");
    doc.text(`${Math.round(d.totalFuelSold)} Gallons`, margin + 144, currentY + 4);
    doc.setFont("Helvetica", "normal");

    currentY += 5.5;
  });
  currentY += 10;

  // 3. Operational Action Recommendations (AI Rules)
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(colors.primaryBg[0], colors.primaryBg[1], colors.primaryBg[2]);
  doc.text("6. Actionable Operational Optimization Protocol", margin, currentY);
  currentY += 5;

  // Decide recommendations based on variables
  const recommendations: string[] = [];

  const systemRho = theory.rho;
  if (!isFinite(systemRho) || systemRho >= 0.95) {
    recommendations.push("🚨 HIGH CRITICAL CAPACITY CONGESTION WARNING: Station load utilization factor exceeds 95%. Standard operations will break downstream, creating continuous backlog. Instantly scale dispensers count by 1 to 2 servers to relieve severe arrival spikes.");
  } else if (systemRho >= 0.75) {
    recommendations.push("⚡ MODERATE BOTTLE-NECK ACTION PLAN: The system is running tight (utilization between 75% and 95%). Operational buffer length is low. Scheduling additional service shifts or utilizing multi-disciplined operators during high rush cycles will prevent congestion cascades.");
  } else {
    recommendations.push("✅ BALANCED STATION STEADY STATE: Capacity utilization is healthy. The system possesses spare load tolerance under regular traffic spikes. Maintain current dispenser allocation settings.");
  }

  if (metrics.averageWaitTimeSim >= 4.0) {
    recommendations.push("🕒 WAITING TIMES CHURN ALERT: Customer queue times exceed tolerable margins. To reduce immediate churn risk, verify if the VIP priority lanes can bypass non-commercial traffic, or split dispensers by pipeline classes.");
  }

  if (!config.vipEnabled) {
    recommendations.push("🌟 OPPORTUNISTIC SERVICE DELEGATION: VIP Priority lane rules is currently DISABLED. By designing a dedicated priority route, you can secure high-margin commercial contract diesel lines or optimize fleet flow velocities.");
  }

  if (config.separateQueues) {
    recommendations.push("🔀 PIPELINE ROUTING ACTION: Multi-lane queuing structures are active. In standard queuing theory, unified single-line workflows (snake configuration feeding the next available server) lower overall waiting variances by up to 35% compared to disjoint queues where vehicles get stuck behind slow customers.");
  }

  doc.setFont("Helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);

  recommendations.forEach((rec, idx) => {
    const wrappedRec = doc.splitTextToSize(`${idx + 1}. ${rec}`, contentWidth - 4);
    
    // Draw bubble or box
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    const boxH = (wrappedRec.length * 3.8) + 4;
    doc.rect(margin, currentY, contentWidth, boxH, "FD");

    // Left visual tag
    doc.setFillColor(colors.accentBlue[0], colors.accentBlue[1], colors.accentBlue[2]);
    doc.rect(margin, currentY, 1.5, boxH, "F");

    doc.setTextColor(colors.textDark[0], colors.textDark[1], colors.textDark[2]);
    doc.text(wrappedRec, margin + 4, currentY + 4);
    
    currentY += boxH + 2.5;
  });

  // Page 2 Footer stamp
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(colors.textMuted[0], colors.textMuted[1], colors.textMuted[2]);
  doc.text("PETROFLOW REPORT CENTER | APPROVED QUEUE SYSTEMS ANALYSIS", margin, pageHeight - 12);
  doc.text("PAGE 2 of 2", pageWidth - margin - 15, pageHeight - 12);

  // Trigger browser download action
  const cleanName = config.timeOfDay.toLowerCase().replace(" ", "_");
  const filename = `petroflow_${cleanName}_evaluation_report.pdf`;
  doc.save(filename);
}
