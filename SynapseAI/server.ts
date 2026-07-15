import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { generateSyntheticData } from "./src/dataGenerator.ts";
import { IsolationForest } from "./src/isolationForest.ts";
import { DataPoint } from "./src/types.ts";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory store for synthetic logs (so users can trigger regenerate and persist state in-session)
let sessionDataPoints: DataPoint[] = [];

// Lazy initializer for Gemini Client
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      geminiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return geminiClient;
}

// Route to generate / regenerate 50 rows of synthetic cyber/banking logs
app.get("/api/generate-data", (req, res) => {
  try {
    sessionDataPoints = generateSyntheticData();
    res.json({
      success: true,
      message: "Generated 50 rows of high-fidelity cybersecurity and financial transaction logs.",
      count: sessionDataPoints.length,
      data: sessionDataPoints,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint to run IsolationForest and evaluate Quantum HNDL heuristics
app.post("/api/analyze", async (req, res) => {
  try {
    // If no data generated yet, do an initial generation
    if (sessionDataPoints.length === 0) {
      sessionDataPoints = generateSyntheticData();
    }

    const dataCopy = JSON.parse(JSON.stringify(sessionDataPoints)) as DataPoint[];

    // 1. Train and apply Isolation Forest
    const forest = new IsolationForest(100, 256);
    forest.fit(dataCopy);

    let anomaliesCount = 0;
    let quantumRisksCount = 0;

    // First pass: apply Isolation Forest and label categories
    const analyzedData = dataCopy.map((point) => {
      const score = forest.score(point, dataCopy.length);
      const roundedScore = parseFloat(score.toFixed(4));
      
      // An anomaly score >= 0.58 is considered highly suspicious in our synthetic distribution
      const isAnomaly = roundedScore >= 0.58;
      
      // Heuristic rule-based categorization for threat feed
      let threatType: DataPoint['threatType'] = "None";
      let isQuantumHndl = false;

      if (isAnomaly) {
        anomaliesCount++;
        // Apply Harvest Now Decrypt Later heuristic
        if (point.payloadSize > 100 && point.encrypted) {
          isQuantumHndl = true;
          threatType = "Quantum HNDL Threat";
          quantumRisksCount++;
        } else if (point.failedLogins >= 3 || point.amount > 12000) {
          threatType = "Transaction Anomaly";
        } else {
          threatType = "Standard Cyber Threat";
        }
      }

      return {
        ...point,
        anomalyScore: roundedScore,
        isAnomaly,
        isQuantumHndl,
        threatType,
        explanation: "", // to be filled next
      };
    });

    // 2. Identify the flagged anomalies that need AI explanation
    const flaggedThreats = analyzedData.filter((d) => d.isAnomaly);

    if (flaggedThreats.length > 0) {
      const client = getGeminiClient();
      if (client) {
        try {
          // Construct an optimized batch prompt to get all explanations in one quick response
          const prompt = `
            You are an expert AI Cybersecurity & Fraud Incident Response Engineer. 
            Analyze the following flagged cybersecurity and banking events which triggered our anomaly detection system.
            For each event, generate a highly professional, scannable "Explainable AI (XAI)" reason string (max 80 words) describing:
            1. Why it was flagged (e.g., correlations between IP distance, failed logins, high transaction amounts, or huge encrypted payloads).
            2. The security risk it represents (e.g., Harvest-Now-Decrypt-Later (HNDL) exfiltration of encrypted secrets, account takeover, or credential stuffing followed by money laundering).
            3. Recommended mitigation (e.g., immediate rotation of keys, multi-factor authentication locks, payload quarantine).

            Format the response strictly as a JSON array of objects matching this schema:
            [
              {
                "id": "string (the event ID)",
                "explanation": "string (your professional analysis & mitigation)"
              }
            ]

            Events to analyze:
            ${JSON.stringify(flaggedThreats.map(t => ({
              id: t.id,
              username: t.username,
              sourceIp: t.sourceIp,
              location: t.location,
              ipDistance: `${t.ipDistance} km`,
              payloadSize: `${t.payloadSize} MB`,
              encrypted: t.encrypted,
              amount: `$${t.amount}`,
              failedLogins: t.failedLogins,
              threatType: t.threatType
            })), null, 2)}
          `;

          const response = await client.models.generateContent({
            model: "gemini-3.5-flash",
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ["id", "explanation"],
                },
              },
            },
          });

          const responseText = response.text?.trim() || "[]";
          const explanations = JSON.parse(responseText) as Array<{ id: string; explanation: string }>;
          
          // Map explanations back
          const expMap = new Map(explanations.map((e) => [e.id, e.explanation]));
          analyzedData.forEach((p) => {
            if (p.isAnomaly) {
              p.explanation = expMap.get(p.id) || getDefaultExplanation(p);
            }
          });
        } catch (geminiError: any) {
          console.warn("Gemini API call failed, falling back to deterministic local rule engine:", geminiError.message);
          // Fallback to local rule engine explanation
          analyzedData.forEach((p) => {
            if (p.isAnomaly) p.explanation = getDefaultExplanation(p);
          });
        }
      } else {
        // Fallback when GEMINI_API_KEY is not defined or configured yet
        analyzedData.forEach((p) => {
          if (p.isAnomaly) p.explanation = getDefaultExplanation(p);
        });
      }
    }

    // Save analyzed data back to session store (so we keep explanations in view if requested)
    sessionDataPoints = analyzedData;

    res.json({
      success: true,
      eventsAnalyzed: analyzedData.length,
      anomaliesDetected: anomaliesCount,
      quantumRisksDetected: quantumRisksCount,
      data: analyzedData,
    });
  } catch (error: any) {
    console.error("Analysis route error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Deterministic Local Explanations (Fallback/Offline mode)
function getDefaultExplanation(p: DataPoint): string {
  if (p.threatType === "Quantum HNDL Threat") {
    return `[LOCAL XAI ALERT] Quantum Harvest-Now-Decrypt-Later (HNDL) detected. Exfiltrated encrypted payload of ${p.payloadSize}MB from source node (${p.sourceIp}) at ${p.ipDistance} km distance. Suggest isolating host and updating post-quantum crypto schemes.`;
  }
  if (p.threatType === "Transaction Anomaly") {
    return `[LOCAL XAI ALERT] High financial risk detected. Suspicious transaction of $${p.amount} preceded by ${p.failedLogins} failed login attempts from ${p.location}. Indicates probable credential stuffing and unauthorized credit attempt. Recommend freezing transfer.`;
  }
  return `[LOCAL XAI ALERT] Cyber threat correlation. Anomaly score (${p.anomalyScore}) elevated due to atypical IP distance of ${p.ipDistance} km with suspicious concurrent payload volume. Flagged IP ${p.sourceIp} for immediate network access validation.`;
}

// Vite and static asset handlers
async function bootstrap() {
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
    console.log(`Server successfully started on http://localhost:${PORT}`);
  });
}

bootstrap();
