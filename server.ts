import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // Initialize Gemini API client if key is available
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  // API Route: AI Forecast & Optimization Suggestions using M/M/c dynamic inputs
  app.post("/api/gemini/forecast", async (req, res) => {
    try {
      const {
        servers,
        arrivalRate,
        serviceRate,
        timeOfDay,
        vipEnabled,
        separateQueues,
      } = req.body;

      if (!ai) {
        return res.status(503).json({
          error: "Gemini API key is not configured. Please add GEMINI_API_KEY to your Secrets panel or .env file.",
        });
      }

      const prompt = `
        Analyze the following Petrol Pump Queue Simulation parameters and provide smart management strategies:
        - Number of Fuel Dispensers (servers/c): ${servers}
        - Current Arrival Rate (lambda): ${arrivalRate} arrivals/hour
        - Current Service Rate (mu): ${serviceRate} customers/hour per dispenser
        - Selected Time of Day Profile: ${timeOfDay}
        - VIP Priority Lane Enabled: ${vipEnabled ? "Yes" : "No"}
        - Separate Queues for Petrol vs Diesel vs Bikes: ${separateQueues ? "Yes" : "No"}

        Provide optimization recommendations, demand forecasting, dispenser recommendations, and queue-busting ideas based on actual queueing theory analysis.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `You are an expert Queueing Theory Researcher, Operations Management Specialist, and Smart Fuel Station Advisor.
Analyze the petrol station metrics and output a high-impact, professional JSON object with recommendations. No formatting outside of valid JSON.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              peakHourAnalysis: {
                type: Type.STRING,
                description: "Predicted peak flow times and bottleneck analysis based on the selected time of day profile.",
              },
              demandForecast: {
                type: Type.STRING,
                description: "AI projection of customer queue volume trends and fuel stock burn-rate adjustments.",
              },
              staffingOptimization: {
                type: Type.STRING,
                description: "Specific worker/pump-attendant shift recommendations (how many staff, schedule shifts, idle reduction).",
              },
              layoutStrategy: {
                type: Type.STRING,
                description: "Proposed lane physical routing design (VIP bypass, diesel trucks separating from bikes) to improve throughput.",
              },
              optimalDispenserCount: {
                type: Type.INTEGER,
                description: "The mathematical optimal number of dispensers to keep average queue waiting times under 3 minutes.",
              },
              technicalRecommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 highly specific smart digital measures (e.g., RFID, pre-pay gates, mobile app integration) for this size of operation.",
              },
            },
            required: [
              "peakHourAnalysis",
              "demandForecast",
              "staffingOptimization",
              "layoutStrategy",
              "optimalDispenserCount",
              "technicalRecommendations",
            ],
          },
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response received from Gemini.");
      }

      const reportData = JSON.parse(responseText.trim());
      return res.json(reportData);
    } catch (error: any) {
      console.error("Gemini Forecast API Error:", error);
      return res.status(500).json({
        error: "Failed to generate AI strategy. Please check server logs and configuration.",
        message: error?.message || String(error),
      });
    }
  });

  // Serve static files / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
