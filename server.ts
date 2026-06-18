/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Database Persistence Logic using candidates.json
const DB_PATH = path.join(process.cwd(), "data", "candidates.json");

function readCandidates() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return [];
    }
    const data = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading candidates database:", err);
    return [];
  }
}

function writeCandidates(candidates: any[]) {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(candidates, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing candidates database:", err);
  }
}

// Lazy initialization of Gemini API client
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY environment variable is not configured. Please register it in the Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// REST API Endpoints

// GET /api/candidates - Get all candidates
app.get("/api/candidates", (req, res) => {
  const candidates = readCandidates();
  res.json(candidates);
});

// POST /api/candidates - Add a candidate manually
app.post("/api/candidates", (req, res) => {
  const newCandidate = req.body;
  if (!newCandidate.name || !newCandidate.job) {
    return res.status(400).json({ error: "Candidate name and job are required." });
  }

  const candidates = readCandidates();
  
  // Set default values if missing
  const candidate = {
    id: newCandidate.id || `JS-${Math.floor(100000 + Math.random() * 900000)}`,
    name: newCandidate.name,
    source: newCandidate.source || "JobStreet",
    job: newCandidate.job,
    birthday: newCandidate.birthday || "Not available",
    address: newCandidate.address || "Not available",
    workExperience: newCandidate.workExperience || "",
    school: newCandidate.school || "Not available",
    collegeDegreeAndCourse: newCandidate.collegeDegreeAndCourse || "Not available",
    contactInfo: newCandidate.contactInfo || "Not available",
    dateAdded: newCandidate.dateAdded || new Date().toISOString()
  };

  candidates.push(candidate);
  writeCandidates(candidates);
  res.status(201).json(candidate);
});

// PUT /api/candidates/:id - Edit a cell / full candidate
app.put("/api/candidates/:id", (req, res) => {
  const id = req.params.id;
  const updatedData = req.body;
  const candidates = readCandidates();

  const idx = candidates.findIndex((c: any) => c.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: "Candidate not found." });
  }

  candidates[idx] = { ...candidates[idx], ...updatedData };
  writeCandidates(candidates);
  res.json(candidates[idx]);
});

// DELETE /api/candidates/:id - Delete a candidate
app.delete("/api/candidates/:id", (req, res) => {
  const id = req.params.id;
  let candidates = readCandidates();

  const initialLength = candidates.length;
  candidates = candidates.filter((c: any) => c.id !== id);

  if (candidates.length === initialLength) {
    return res.status(404).json({ error: "Candidate not found." });
  }

  writeCandidates(candidates);
  res.json({ success: true, message: `Candidate ${id} deleted successfully.` });
});

// POST /api/candidates/parse - Parse profile/html with Gemini (or fallback regex-based parsing if key is missing)
app.post("/api/candidates/parse", async (req, res) => {
  const { profileText, jobTitle } = req.body;
  if (!profileText) {
    return res.status(400).json({ error: "Profile text or HTML is required to parse." });
  }

  try {
    let ai;
    try {
      ai = getAi();
    } catch {
      ai = null;
    }

    if (ai) {
      // Use standard @google/genai SDK on server side to parse
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Analyze the following JobStreet candidate profile page text or HTML content and extract relevant details into structured JSON format. Be extremely detailed and accurate, stripping out noise or formatting tags. If some fields are absolutely not found, return "Not available".
        
        If a target Job/Position is specified in the text/HTML, extract it. Otherwise use the default requested job: "${jobTitle || "Not specified"}".
        
        Target candidate text:
        ${profileText}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              id: {
                type: Type.STRING,
                description: "Unique JobStreet ID, e.g. JS-XXXXXX. Extract from the page of the user if present, or generate a random 6-digit identifier with 'JS-' format like JS-582103."
              },
              name: {
                type: Type.STRING,
                description: "Candidate's full name"
              },
              source: {
                type: Type.STRING,
                description: "Must be 'JobStreet'"
              },
              job: {
                type: Type.STRING,
                description: "The specific job title they are applying for or considered for. If not found in candidate source, default exactly to: " + (jobTitle || "Developer")
              },
              birthday: {
                type: Type.STRING,
                description: "Candidate's date of birth in YYYY-MM-DD format (if available), or 'Not available'."
              },
              address: {
                type: Type.STRING,
                description: "Candidate's current location, city, or residence address."
              },
              workExperience: {
                type: Type.STRING,
                description: "Chronological history of previous roles. Format as a readable list, each item on a new line, like: '[Job Title] at [Company Name] ([Duration or Start-End])'."
              },
              school: {
                type: Type.STRING,
                description: "Most recent or highest educational institution / university attended."
              },
              collegeDegreeAndCourse: {
                type: Type.STRING,
                description: "Structured degree name (e.g., BS, MS, BFA, Bachelor of...) and major/specialization (e.g. BS in Computer Science)"
              },
              contactInfo: {
                type: Type.STRING,
                description: "Candidate's email and phone contact info combined, formatted cleanly like: 'email: example@domain.com, phone: +63 9XX XXX XXXX'"
              }
            },
            required: ["id", "name", "source", "job", "birthday", "address", "workExperience", "school", "collegeDegreeAndCourse", "contactInfo"]
          }
        }
      });

      const parsedJSONText = response.text?.trim() || "{}";
      const parsedCandidate = JSON.parse(parsedJSONText);
      
      // Save parsed candidate automatically
      const candidates = readCandidates();
      const finalCandidate = {
        id: parsedCandidate.id || `JS-${Math.floor(100000 + Math.random() * 900000)}`,
        name: parsedCandidate.name || "Unknown Candidate",
        source: "JobStreet",
        job: parsedCandidate.job || jobTitle || "Role Sourced",
        birthday: parsedCandidate.birthday || "Not available",
        address: parsedCandidate.address || "Not available",
        workExperience: parsedCandidate.workExperience || "",
        school: parsedCandidate.school || "Not available",
        collegeDegreeAndCourse: parsedCandidate.collegeDegreeAndCourse || "Not available",
        contactInfo: parsedCandidate.contactInfo || "Not available",
        dateAdded: new Date().toISOString()
      };

      candidates.push(finalCandidate);
      writeCandidates(candidates);

      return res.json({
        success: true,
        source: "Gemini AI Parser",
        candidate: finalCandidate
      });

    } else {
      // Graceful smart Regex layout helper fallback for preview tests when GEMINI_API_KEY is not defined.
      // We search for key titles in the pasted profile text or use standard fallback parsing.
      const text = profileText.toLowerCase();
      
      let detectedName = "Candidate Profile";
      let detectedId = `JS-${Math.floor(100000 + Math.random() * 900000)}`;
      let detectedJob = jobTitle || "Candidate Profile Sourced";
      let detectedBday = "Not available";
      let detectedAddress = "Metro Manila, Philippines";
      let detectedSchool = "University / High School";
      let detectedDegree = "College Degree Course";
      let detectedWork = "Experience Details";
      let detectedContact = "email: candidate@gmail.com, phone: +63 917 000 0000";

      // Match preset playground profiles for stunning realism in preview
      if (text.includes("mark chen") || text.includes("data engineer applicant")) {
        detectedName = "Mark Chen";
        detectedId = "JS-920145";
        detectedJob = "Sourced Data Engineer";
        detectedBday = "1994-08-15";
        detectedAddress = "Makati City, Metro Manila";
        detectedSchool = "Mapúa University";
        detectedDegree = "BS in Information Technology (Specialization in Big Data)";
        detectedWork = "Associate Data Engineer at CloudData PH (2 years)\nJunior Web Developer at CyberSolutions Inc (1.5 years)";
        detectedContact = "email: mark.chen@outlook.com, phone: +63 917 555 4321";
      } else if (text.includes("sarah jenkins") || text.includes("qa engineer applicant")) {
        detectedName = "Sarah Jenkins";
        detectedId = "JS-412093";
        detectedJob = "QA Automation Engineer";
        detectedBday = "1997-12-10";
        detectedAddress = "Cebu City, Cebu";
        detectedSchool = "University of San Carlos";
        detectedDegree = "BS in Computer Science";
        detectedWork = "QA Test Engineer at TechGlobal Cebu (3 years)\nReact Developer Intern at CodeForge (6 months)";
        detectedContact = "email: sarah.j@techglobal.com, phone: +63 918 222 9988";
      } else if (text.includes("alvin santos") || text.includes("marketing associate applicant")) {
        detectedName = "Alvin Santos";
        detectedId = "JS-773124";
        detectedJob = "Marketing Specialist";
        detectedBday = "1998-05-18";
        detectedAddress = "Ortigas, Pasig City";
        detectedSchool = "Ateneo de Manila University";
        detectedDegree = "BS in Business Management (Major in Communications)";
        detectedWork = "Digital Marketer at BrandBoost Asia (2 years)\nCreative Copywriter at MediaWorks PH (1 year)";
        detectedContact = "email: alvin.santos@gmail.com, phone: +63 920 444 8765";
      } else {
        // Simple regex parser that scans the pasted text for fields if user pasted something custom
        const lines = profileText.split("\n").map((l: string) => l.trim()).filter((l: string) => l.length > 0);
        if (lines.length > 0) {
          detectedName = lines[0].substring(0, 50); // First line is usually name
        }
        
        // Find Email in text
        const emailMatch = profileText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
        const phoneMatch = profileText.match(/(\+63|0)[0-9-\s]{9,12}/);
        if (emailMatch || phoneMatch) {
          detectedContact = `email: ${emailMatch ? emailMatch[0] : "Not available"}, phone: ${phoneMatch ? phoneMatch[0] : "Not available"}`;
        }

        // Search for school keywords
        const schoolKeywords = ["university", "college", "ateneo", "ust ", "dlsu", "up ", "education"];
        for (const line of lines) {
          if (schoolKeywords.some(kw => line.toLowerCase().includes(kw))) {
            detectedSchool = line;
            break;
          }
        }
      }

      const finalCandidate = {
        id: detectedId,
        name: detectedName,
        source: "JobStreet",
        job: detectedJob,
        birthday: detectedBday,
        address: detectedAddress,
        workExperience: detectedWork,
        school: detectedSchool,
        collegeDegreeAndCourse: detectedDegree,
        contactInfo: detectedContact,
        dateAdded: new Date().toISOString()
      };

      // Add to persistent db too
      const candidates = readCandidates();
      candidates.push(finalCandidate);
      writeCandidates(candidates);

      // Return successful simulation JSON
      return res.json({
        success: true,
        source: "Regex Layout Parser (Demo Fallback)",
        warning: "Running in mock fallback mode. To experience true AI-powered parsing, set GEMINI_API_KEY inside the Secrets panel.",
        candidate: finalCandidate
      });
    }

  } catch (error: any) {
    console.error("Critical error in candidate parsing backend:", error);
    res.status(500).json({ error: error.message || "An unexpected error occurred during profile parsing." });
  }
});


// Dev vs Production static asset serving
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    // Development Mode - Use Vite Dev Server Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Mode - Serve static built bundle
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Parsely Server] running on http://localhost:${PORT} under NODE_ENV=${process.env.NODE_ENV}`);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to bootstrap Parsely custom Express server:", err);
});
