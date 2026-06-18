/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { MockJobStreetProfile, Candidate } from "../types";
import { 
  Plus, 
  Chrome, 
  Sparkles, 
  RefreshCw, 
  Globe, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  Calendar,
  Layers,
  ChevronRight,
  FileText,
  BadgeAlert,
  Send,
  Loader2
} from "lucide-react";

// Interactive template profiles for the simulator
const DEMO_PROFILES: MockJobStreetProfile[] = [
  {
    id: "920145",
    name: "Mark Chen",
    avatarColor: "bg-blue-600",
    job: "Data Engineer",
    birthday: "August 15, 1994",
    address: "Makati City, Metro Manila, Philippines",
    school: "Mapúa University",
    collegeDegreeAndCourse: "BS in Information Technology (Specialization in Big Data Science)",
    email: "mark.chen@outlook.com",
    phone: "+63 917 555 4321",
    rawResumeText: `MARK CHEN
PHONES: +63 917 555 4321, EMAIL: mark.chen@outlook.com
COGNIZANT EXPERIENCE:
* Associate Data Engineer at CloudData PH (Jan 2024 - Present - 2 years): Built data pipelines, ETL mappings, utilized AWS Athena and SQL queries.
* Junior Web Developer at CyberSolutions Inc (Jun 2022 - Dec 2023 - 1.5 years): Configured MySQL schemas and Node.js REST APIs.
EDUCATION:
* Mapúa University: BS in Information Technology (Specialization in Big Data Science) - Graduated 2022.
BIRTHDAY: Born 1994-08-15.`
  },
  {
    id: "412093",
    name: "Sarah Jenkins",
    avatarColor: "bg-purple-600",
    job: "QA Automation Engineer",
    birthday: "December 10, 1997",
    address: "Cebu City, Cebu, Philippines",
    school: "University of San Carlos",
    collegeDegreeAndCourse: "BS in Computer Science",
    email: "sarah.j@techglobal.com",
    phone: "+63 918 222 9988",
    rawResumeText: `SARAH JENKINS
CONTACT: sarah.j@techglobal.com, +63 918 222 9988
ROLES WORKED:
* QA Test Engineer at TechGlobal Cebu (Jul 2023 - Present - 3 years): Authored Selenium automation scripts, configured Cypress, managed CI/CD pipelines.
* React Developer Intern at CodeForge (Jan 2023 - Jun 2023 - 6 months): Conducted frontend UI regression testing in Jest.
SCHOOL:
* University of San Carlos: Bachelor of Science in Computer Science - Graduated March 2023.
BIRTHDAY: 1997-12-10.`
  },
  {
    id: "773124",
    name: "Alvin Santos",
    avatarColor: "bg-pink-600",
    job: "Marketing Specialist",
    birthday: "May 18, 1998",
    address: "Ortigas, Pasig City, Philippines",
    school: "Ateneo de Manila University",
    collegeDegreeAndCourse: "BS in Business Management (Major in Communications)",
    email: "alvin.santos@gmail.com",
    phone: "+63 920 444 8765",
    rawResumeText: `ALVIN SANTOS
MOBILE: +63 920 444 8765 | EMAIL: alvin.santos@gmail.com
PROFESSIONAL EXPERIENCE:
* Digital Marketer at BrandBoost Asia (Mar 2024 - Present - 2 years): Conducted lead conversion strategies, ran Google Ads, planned SEO copy.
* Creative Copywriter at MediaWorks PH (Jan 2023 - Feb 2024 - 1 year): Wrote social media marketing copy, handled PR letters.
EDUCATION:
* Ateneo de Manila University: BS in Business Management, Major in Communications. Graduated 2023.
DOB: Born May 18, 1998.`
  }
];

interface JobStreetSimulatorProps {
  onCandidateParsed: (candidate: Candidate) => void;
}

export default function JobStreetSimulator({ onCandidateParsed }: JobStreetSimulatorProps) {
  const [selectedProfile, setSelectedProfile] = useState<MockJobStreetProfile>(DEMO_PROFILES[0]);
  
  // Custom resume parsing text-area sandbox
  const [customTextMode, setCustomTextMode] = useState(false);
  const [customText, setCustomText] = useState("");
  const [customJob, setCustomJob] = useState("Software Engineer");

  // Extension status variables (Feature 1 status indicator requirements)
  const [parsingStatus, setParsingStatus] = useState<"idle" | "parsing" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [parsedCandidateResult, setParsedCandidateResult] = useState<Candidate | null>(null);
  const [apiWarning, setApiWarning] = useState<string | null>(null);

  // Trigger Backend parsing pipeline
  const handleParseProfile = async () => {
    setParsingStatus("parsing");
    setStatusMessage("Chrome Extension injecting... Reading candidate DOM...");
    setParsedCandidateResult(null);
    setApiWarning(null);

    const textToParse = customTextMode ? customText : selectedProfile.rawResumeText;
    const fallbackJob = customTextMode ? customJob : selectedProfile.job;

    if (customTextMode && !textToParse.trim()) {
      setParsingStatus("error");
      setStatusMessage("Unable to parse: Custom profile text is empty.");
      return;
    }

    try {
      // Simulate progress sequence for immersive feel
      await new Promise(resolve => setTimeout(resolve, 800));
      setStatusMessage("Extracting structured candidate tags... Initializing backend parsing channel...");
      await new Promise(resolve => setTimeout(resolve, 800));
      setStatusMessage("Invoking Gemini 3.5 AI Core Parser on server node...");

      // Call Express API Server Node
      const response = await fetch("/api/candidates/parse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          profileText: textToParse,
          jobTitle: fallbackJob
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: Failed with status ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        setParsingStatus("success");
        setStatusMessage(`Successfully parsing! Candidate matching ${result.candidate.name} updated in Workspace.`);
        setParsedCandidateResult(result.candidate);
        onCandidateParsed(result.candidate);

        if (result.warning) {
          setApiWarning(result.warning);
        }
      } else {
        throw new Error(result.error || "Parsing outcome failed.");
      }
    } catch (err: any) {
      console.error(err);
      setParsingStatus("error");
      setStatusMessage(`Parsing Failed: ${err.message || "An issue occurred connecting to backend server."}`);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="jobstreet-recruiter-simulator-container">
      
      {/* LEFT: Simulated JobStreet Candidate Sourcing Page */}
      <div className="lg:col-span-8 flex flex-col border border-slate-200 rounded-2xl overflow-hidden bg-slate-100 shadow-sm">
        
        {/* Simulated Browser Bar */}
        <div className="bg-slate-200 px-4 py-3 border-b border-slate-300 flex items-center gap-3 select-none">
          <div className="flex gap-1.5 shrink-0">
            <span className="w-3 h-3 bg-red-400 rounded-full inline-block"></span>
            <span className="w-3 h-3 bg-yellow-400 rounded-full inline-block"></span>
            <span className="w-3 h-3 bg-green-400 rounded-full inline-block"></span>
          </div>
          
          <div className="flex-1 bg-white border border-slate-300 rounded-lg py-1 px-3 flex items-center text-xs text-slate-500 gap-1.5 truncate leading-none">
            <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-mono text-slate-400 select-none">https://</span>
            <span className="font-mono text-slate-600 truncate">www.jobstreet.com.ph/en/candidate/profile/{customTextMode ? "custom-upload" : selectedProfile.id}</span>
          </div>
          
          <div className="flex items-center shrink-0 text-slate-600 bg-slate-100 border border-slate-300 rounded-lg px-2 py-1 gap-1 text-xs font-semibold">
            <Chrome className="w-3.5 h-3.5 text-blue-600" />
            <span>JobStreet Sandbox</span>
          </div>
        </div>

        {/* Browser Sandbox Workspace Content */}
        <div className="p-6 bg-slate-50 h-[580px] overflow-y-auto font-sans flex flex-col">
          
          {/* Sourcing sandbox controls */}
          <div className="mb-6 flex gap-3 border-b border-slate-200 pb-4 justify-between items-center bg-white p-3.5 rounded-xl shadow-2xs">
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Candidate Explorer</p>
              <h4 className="text-sm font-semibold text-slate-700">Select candidate preset:</h4>
            </div>
            
            <div className="flex gap-2 shrink-0">
              {DEMO_PROFILES.map(profile => (
                <button
                  key={profile.id}
                  onClick={() => {
                    setSelectedProfile(profile);
                    setCustomTextMode(false);
                    setParsingStatus("idle");
                    setStatusMessage("");
                    setParsedCandidateResult(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    !customTextMode && selectedProfile.id === profile.id
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                  }`}
                >
                  {profile.name}
                </button>
              ))}
              
              <button
                onClick={() => {
                  setCustomTextMode(true);
                  setParsingStatus("idle");
                  setStatusMessage("");
                  setParsedCandidateResult(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                  customTextMode
                    ? "bg-purple-600 text-white shadow-xs"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                }`}
              >
                <FileText className="w-3 h-3" />
                Custom Parsing
              </button>
            </div>
          </div>

          {/* Render JobStreet Profile Layout */}
          {!customTextMode ? (
            <div className="bg-white border border-slate-150 rounded-xl p-6 shadow-2xs flex-1 flex flex-col relative" id="jobstreet-profile-layout">
              {/* JobStreet Stamp Logo */}
              <div className="absolute top-6 right-6 select-none bg-[#1C3F94]/10 border border-[#1C3F94]/20 text-[#1C3F94] font-black text-[10px] rounded px-2 py-0.5 tracking-wider uppercase">
                jobstreet candidate profile
              </div>

              {/* Head Section */}
              <div className="flex items-start gap-4 pb-6 border-b border-slate-100">
                <div className={`w-16 h-16 rounded-full ${selectedProfile.avatarColor} text-white flex items-center justify-center font-bold text-2xl select-none font-sans shrink-0 shadow-xs uppercase`}>
                  {selectedProfile.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-slate-800">{selectedProfile.name}</h3>
                  <p className="text-sm font-medium text-slate-500 flex items-center gap-1">
                    <Briefcase className="w-3.5 h-3.5 text-slate-450" />
                    Considering for: <strong className="text-emerald-700 font-semibold">{selectedProfile.job}</strong>
                  </p>
                  <p className="text-xs text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {selectedProfile.address}
                  </p>
                </div>
              </div>

              {/* Details sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 flex-1">
                <div className="space-y-4">
                  <div>
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5 leading-none">
                      <GraduationCap className="w-4 h-4 text-emerald-600" />
                      Academic Background
                    </h5>
                    <div className="bg-slate-50 border border-slate-100 rounded-lg p-3">
                      <p className="text-sm font-bold text-slate-700 leading-tight">{selectedProfile.school}</p>
                      <p className="text-xs text-slate-555 mt-1 leading-snug">{selectedProfile.collegeDegreeAndCourse}</p>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5 leading-none">
                      <Calendar className="w-4 h-4 text-emerald-600" />
                      Candidate Demographics
                    </h5>
                    <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 flex justify-between items-center">
                      <span className="text-xs font-medium text-slate-500">Birthday (Bday):</span>
                      <span className="text-xs font-semibold text-slate-700 font-mono">{selectedProfile.birthday}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5 leading-none">
                      <Briefcase className="w-4 h-4 text-emerald-600" />
                      Work Experience History
                    </h5>
                    <div className="bg-slate-50 border border-slate-100 rounded-lg p-3">
                      <p className="text-xs font-mono whitespace-pre-line text-slate-600 leading-relaxed font-sans">
                        {selectedProfile.rawResumeText.split("EXPERIENCE:\n")[1]?.split("EDUCATION:\n")[0] || selectedProfile.job}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5 leading-none">
                      <User className="w-4 h-4 text-emerald-600" />
                      Contact Channels (Encrypted on UI)
                    </h5>
                    <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 space-y-1.5 text-xs">
                      <p className="flex items-center gap-2 text-slate-605">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono text-slate-700 font-semibold">{selectedProfile.email}</span>
                      </p>
                      <p className="flex items-center gap-2 text-slate-605">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono text-slate-700 font-semibold">{selectedProfile.phone}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Decorative JobStreet Job Footer detail */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between text-[11px] text-slate-400 select-none">
                <span>Job Ref No: JS-{selectedProfile.id}82</span>
                <span>Posted via JobStreet Sourcing portal</span>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-150 rounded-xl p-5 shadow-2xs flex-1 flex flex-col space-y-4">
              <div className="bg-purple-55/70 border border-purple-100 rounded-lg px-4 py-3 leading-snug">
                <p className="text-xs text-purple-900">
                  ⚡ <strong>Resume Sandbox:</strong> Paste any raw candidate resume content or copy-pasta profile text below. Set the candidate's targeted job, and we'll structured parser them.
                </p>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Expected Target Job Title:</label>
                  <input
                    type="text"
                    value={customJob}
                    onChange={(e) => setCustomJob(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600/30"
                    placeholder="e.g. Senior Software Architect"
                  />
                </div>
              </div>

              <div className="flex-1 flex flex-col">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Paste Resume or Profile Text Here:</label>
                <textarea
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Paste Candidate profile, Work experience history, academic universities attended, DOB, phone/email and our parser engine will isolate all 10 schema fields!"
                  className="w-full flex-1 min-h-[220px] p-3 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600/30 font-mono resize-none leading-relaxed"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: FLOATING PARSELY CHROME EXTENSION WIDGET SIMULATOR */}
      <div className="lg:col-span-4 flex flex-col">
        <div className="bg-[#1A1F26] text-white rounded-2xl p-5 border border-slate-800 shadow-xl flex flex-col h-full ring-2 ring-emerald-500/20" id="parsely-chrome-extension-overlay">
          
          {/* Extension Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4 select-none">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-600 rounded-lg shrink-0">
                <Chrome className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="text-sm font-bold tracking-tight text-white flex items-center gap-1">
                  Parsely V1
                  <span className="bg-emerald-900/50 text-emerald-400 text-[9px] px-1.5 py-0.2 rounded font-semibold uppercase">ACTIVE</span>
                </h4>
                <p className="text-[10px] text-slate-400">Chrome Extension Widget</p>
              </div>
            </div>
            
            <div className="p-1 bgColor-slate-800 border border-slate-700/50 rounded text-[10px] uppercase font-bold text-emerald-400 font-mono tracking-wider px-2 select-none">
              v1.0.2
            </div>
          </div>

          {/* Body Section */}
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-3.5">
              <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800/40 space-y-1.5">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span>Current Tab Address:</span>
                  <span className="text-[10px] font-mono text-[#1C3F94] bg-sky-100 border border-sky-200 px-1.5 py-0.2 rounded font-bold uppercase select-none">JobStreet Matches</span>
                </div>
                <p className="font-mono text-[11px] text-slate-350 truncate">
                  {customTextMode ? "Custom Resume Text Field" : `jobstreet.com.ph/candidate/id/${selectedProfile.id}`}
                </p>
              </div>

              {/* Main Action Call */}
              <button
                onClick={handleParseProfile}
                disabled={parsingStatus === "parsing"}
                className={`w-full py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ${
                  parsingStatus === "parsing"
                    ? "bg-slate-800 text-slate-400 cursor-not-allowed"
                    : customTextMode
                      ? "bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 active:scale-98 text-white"
                      : "bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-700 hover:to-cyan-700 active:scale-98 text-white"
                }`}
                id="btn-trigger-parsely-extension"
              >
                {parsingStatus === "parsing" ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                    <span>Parsing profile...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-305" />
                    <span>Parse Candidate</span>
                  </>
                )}
              </button>

              {/* Status Indicator requirements */}
              <div className="p-4 rounded-xl border bg-[#1E252E] border-slate-800" id="extension-status-indicator">
                <div className="flex items-center justify-between mb-2 select-none">
                  <span className="text-xs text-slate-400 uppercase font-black tracking-wider">Extension Status:</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    parsingStatus === "idle" ? "bg-slate-850 text-slate-405 border border-slate-700" :
                    parsingStatus === "parsing" ? "bg-amber-950/50 text-amber-400 border border-amber-900" :
                    parsingStatus === "success" ? "bg-emerald-950/50 text-emerald-400 border border-emerald-900 animate-pulse" :
                    "bg-red-910 text-red-400 border border-red-900"
                  }`}>
                    {parsingStatus}
                  </span>
                </div>
                
                {statusMessage ? (
                  <p className="text-xs font-serif leading-relaxed text-slate-300 font-mono">
                    {statusMessage}
                  </p>
                ) : (
                  <p className="text-xs leading-relaxed text-slate-500 font-mono">
                    Ready. Navigate a valid candidate profile on JobStreet and click 'Parse Candidate'.
                  </p>
                )}
              </div>
            </div>

            {/* Parsing Outcome Preview drawer */}
            {parsedCandidateResult && (
              <div className="p-3.5 bg-slate-900 border border-emerald-900/65 rounded-xl space-y-2 mt-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-emerald-400 tracking-wider">PARSED OUTCOME PREVIEW:</span>
                  <span className="text-[9px] text-[#1C3F94] bg-sky-100 px-1 py-0.2 rounded font-bold uppercase select-none">JobStreet V1 Schema</span>
                </div>
                <div className="space-y-1 text-xs">
                  <p className="text-slate-200"><strong>Name:</strong> {parsedCandidateResult.name}</p>
                  <p className="text-slate-350 truncate"><strong>Degree:</strong> {parsedCandidateResult.collegeDegreeAndCourse}</p>
                  <p className="text-slate-350 truncate"><strong>School:</strong> {parsedCandidateResult.school}</p>
                  <p className="text-slate-350"><strong>Birthday:</strong> {parsedCandidateResult.birthday}</p>
                  <p className="text-slate-350 truncate"><strong>Contact:</strong> {parsedCandidateResult.contactInfo}</p>
                </div>
                {apiWarning && (
                  <div className="bg-amber-950/40 text-[10px] border border-amber-900/50 text-amber-300 p-2 rounded flex items-start gap-1.5 leading-snug">
                    <BadgeAlert className="w-3.5 h-3.5 shrink-0 text-amber-400" />
                    <span>{apiWarning}</span>
                  </div>
                )}
              </div>
            )}

            {/* Info and Credits */}
            <div className="text-[10px] text-slate-550 border-t border-slate-900 pt-3 flex flex-col gap-1 mt-4 select-none">
              <p>📍 Candidate data aggregates directly into the master table on the workspace dashboard.</p>
              <p className="text-slate-600">Parsely Extension Simulator © V1 Prod-Ready</p>
            </div>
          </div>
          
        </div>
      </div>

    </div>
  );
}
