/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Chrome, Download, Copy, Check, FileText, Settings, Sparkles, HelpCircle, AlertTriangle } from "lucide-react";

export default function ExtensionSetup() {
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [originUrl, setOriginUrl] = useState("http://localhost:3000");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOriginUrl(window.location.origin);
    }
  }, []);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFile(id);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  const manifestCode = `{
  "manifest_version": 3,
  "name": "Parsely JobStreet Sourcing Widget",
  "version": "1.0.0",
  "description": "Parse candidate profiles directly from JobStreet into your Parsely Web Dashboard.",
  "permissions": [
    "activeTab"
  ],
  "host_permissions": [
    "https://*.jobstreet.com.ph/*",
    "https://*.jobstreet.com.my/*",
    "https://*.jobstreet.com.sg/*",
    "${originUrl}/*"
  ],
  "content_scripts": [
    {
      "matches": [
        "https://*.jobstreet.com.ph/*",
        "https://*.jobstreet.com.my/*",
        "https://*.jobstreet.com.sg/*"
      ],
      "js": ["content.js"],
      "run_at": "document_end"
    }
  ],
  "action": {
    "default_popup": "popup.html"
  }
}`;

  const contentJsCode = `/**
 * Parsely Chrome Extension Content Script
 * Auto-injects a Parser widget on JobStreet candidate profiles.
 * Synthesized dynamically for: ${originUrl}
 */

function injectParselyButton() {
  // Check if button is already injected
  if (document.getElementById("parsely-injected-trigger")) return;

  // Verify we are on a Candidate Profile page
  const pageText = document.body.innerText || "";
  const isJobStreetProfile = window.location.href.includes("/candidate/") || pageText.includes("Candidate Profile") || pageText.includes("Resume");

  if (!isJobStreetProfile) return;

  // Create float widget
  const container = document.createElement("div");
  container.id = "parsely-injected-trigger";
  container.style.position = "fixed";
  container.style.bottom = "24px";
  container.style.right = "24px";
  container.style.zIndex = "999999";
  container.style.fontFamily = "system-ui, sans-serif";

  const button = document.createElement("button");
  button.innerText = "➕ Save to Parsely";
  button.style.backgroundColor = "#059669";
  button.style.color = "white";
  button.style.border = "none";
  button.style.borderRadius = "12px";
  button.style.padding = "12px 18px";
  button.style.fontSize = "14px";
  button.style.fontWeight = "bold";
  button.style.cursor = "pointer";
  button.style.boxShadow = "0 10px 15px -3px rgba(0, 0, 0, 0.3)";
  button.style.transition = "transform 0.2s";

  const statusIndicator = document.createElement("span");
  statusIndicator.innerText = "";
  statusIndicator.style.marginLeft = "10px";
  statusIndicator.style.fontSize = "12px";

  button.addEventListener("click", async () => {
    button.disabled = true;
    button.innerText = "⏳ Parsing with Gemini AI...";
    button.style.backgroundColor = "#047857";

    const documentText = document.body.innerText;
    const currentUrl = window.location.href;

    try {
      const response = await fetch("${originUrl}/api/candidates/parse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          profileText: documentText + "\\\\n\\\\nSource URI: " + currentUrl,
          jobTitle: "Sourced Candidate"
        })
      });

      const res = await response.json();
      if (res.success) {
        button.innerText = "✅ Saved Successfully!";
        button.style.backgroundColor = "#10B981";
        setTimeout(() => {
          button.innerText = "➕ Save to Parsely";
          button.style.backgroundColor = "#059669";
          button.disabled = false;
        }, 3000);
      } else {
        throw new Error(res.error || "Failed outcome status.");
      }
    } catch (err) {
      console.error(err);
      button.innerText = "❌ Parsing failed";
      button.style.backgroundColor = "#DC2626";
      setTimeout(() => {
        button.innerText = "➕ Save to Parsely";
        button.style.backgroundColor = "#059669";
        button.disabled = false;
      }, 3000);
    }
  });

  container.appendChild(button);
  document.body.appendChild(container);
  console.log("[Parsely] Chrome Extension data overlay active.");
}

// Poll periodically to monitor page changes or single-page-app loads in JobStreet
setInterval(injectParselyButton, 2000);
injectParselyButton();
`;

  const popupHtmlCode = `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      width: 260px;
      padding: 12px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      margin: 0;
      background-color: #111827;
      color: white;
    }
    .header {
      display: flex;
      align-items: center;
      gap: 8px;
      border-bottom: 1px solid #374151;
      padding-bottom: 8px;
    }
    .logo {
      font-weight: bold;
      color: #10B981;
      font-size: 14px;
    }
    .content {
      padding: 12px 0 4px;
      font-size: 12px;
      line-height: 1.5;
      color: #9CA3AF;
    }
    .link-btn {
      display: block;
      text-align: center;
      background-color: #059669;
      color: white;
      text-decoration: none;
      padding: 8px;
      border-radius: 6px;
      font-weight: bold;
      transition: background-color 0.2s;
    }
    .link-btn:hover {
      background-color: #047857;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">Parsely V1</div>
  </div>
  <div class="content">
    <p>Navigate to any candidate detailed resume page on JobStreet, click <strong>Save to Parsely</strong>, and sync instantly to your recruiter dashboard.</p>
    <a href="${originUrl}" target="_blank" class="link-btn">Open Web Portal</a>
  </div>
</body>
</html>`;

  const triggerDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadAll = () => {
    // We initiate individual downloads for each file if they want, allowing they to save local manifest
    triggerDownload("manifest.json", manifestCode);
    triggerDownload("content.js", contentJsCode);
    triggerDownload("popup.html", popupHtmlCode);
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden" id="extension-install-toolkit-root">
      
      {/* Banner */}
      <div className="bg-slate-900 border-b border-slate-800 p-8 text-white relative">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 mb-2 select-none">
            <Chrome className="w-5 h-5 text-emerald-450" />
            <span className="text-xs font-bold text-slate-400 tracking-wider">CHROME EXTENSION SETUP GUIDE</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white mb-2">Connect your actual Google Chrome browser!</h2>
          <p className="text-sm text-slate-350 leading-relaxed">
            In just 3 minutes, you can install the developer unpacked Chrome Extension in your local browser. 
            Once loaded, it will float on the real JobStreet.com and feed parsed candidate tables directly to this live portal.
          </p>
          <div className="mt-5 flex gap-3 text-xs bg-slate-950/40 p-3 rounded-lg border border-slate-800 leading-snug">
            <Settings className="w-4 h-4 text-emerald-450 shrink-0 select-none mt-0.5" />
            <span>
              <strong>Pre-Configured Domain:</strong> Your localized extension files automatically couple to: <code className="font-mono text-emerald-400 font-bold">{originUrl}</code>
            </span>
          </div>
        </div>
      </div>

      {/* Guide Content */}
      <div className="p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Step List Instructions */}
        <div className="lg:col-span-5 space-y-6">
          <h3 className="text-lg font-bold text-slate-800">Installation Steps:</h3>
          
          <div className="space-y-4 font-sans text-sm text-slate-600">
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0 select-none">1</span>
              <div>
                <p className="font-semibold text-slate-805 mb-0.5">Collect the Source Files</p>
                <p className="text-xs text-slate-550 leading-relaxed">
                  Download the three files on the right tab panel (<code>manifest.json</code>, <code>content.js</code>, and <code>popup.html</code>). Save them together into a new directory on your desktop named <code>parsely-extension</code>.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0 select-none">2</span>
              <div>
                <p className="font-semibold text-slate-805 mb-0.5">Open Extension Controls</p>
                <p className="text-xs text-slate-550 leading-relaxed">
                  In Google Chrome, navigate to the URL: <strong className="font-mono bg-slate-50 border border-slate-250 p-0.5 rounded text-slate-700">chrome://extensions</strong> or select the Extensions icon in the top toolbar.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0 select-none">3</span>
              <div>
                <p className="font-semibold text-slate-805 mb-0.5">Enable Developer Mode</p>
                <p className="text-xs text-slate-550 leading-relaxed">
                  In the top-right corner of the Extensions panel, toggle the switch for <strong>Developer Mode</strong> to the right position. This exposes the developer load options.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0 select-none">4</span>
              <div>
                <p className="font-semibold text-slate-805 mb-0.5">Select Unpacked Extensions folder</p>
                <p className="text-xs text-slate-550 leading-relaxed">
                  In the top-left toolbar, click the action button <strong>Load unpacked</strong>. Browse to you computer and select the <code>parsely-extension</code> folder you just saved.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold text-xs shrink-0 select-none">5</span>
              <div>
                <p className="font-semibold text-[#1C3F94] mb-0.5">Done Sourcing!</p>
                <p className="text-xs text-slate-550 leading-relaxed">
                  Go to <a href="https://www.jobstreet.com.ph" target="_blank" className="text-emerald-600 hover:underline font-semibold">JobStreet</a>, open any candidate detail page, and you will see the floating <strong>➕ Save to Parsely</strong> button overlay automatically! Clicking it will parse the candidate using Gemini and populate this Dashboard in real time!
                </p>
              </div>
            </div>
          </div>

          <div className="bg-sky-50 border border-sky-100 p-4 rounded-xl space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-sky-850 font-bold select-none">
              <Sparkles className="w-4 h-4 text-sky-655" />
              WHY RUN A REAL EXTENSION?
            </div>
            <p className="text-xs text-sky-805 leading-relaxed font-sans">
              Unlike simulated trials, running a real unpack content script validates actual cross-origin network channels, 
              simulates browser session scraping, and delivers true production-grade recruitment performance. Try it!
            </p>
          </div>
        </div>

        {/* RIGHT CODE COPIER TABS */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="flex justify-between items-center bg-slate-50 border border-slate-100 p-3 rounded-lg">
            <span className="text-xs font-bold text-slate-600">EXTENSION CODES:</span>
            <button
              onClick={handleDownloadAll}
              className="flex items-center gap-1 text-xs font-semibold px-3 py-1.5 bg-slate-900 text-white rounded hover:bg-slate-850 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download All Extension Files (.txt)
            </button>
          </div>

          {/* manifest.json tab view */}
          <div className="bg-slate-950 border border-slate-900 rounded-xl overflow-hidden shadow-sm flex flex-col font-mono text-xs">
            <div className="border-b border-slate-900 px-4 py-2.5 flex justify-between items-center bg-slate-900 text-slate-400 font-sans select-none">
              <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                <FileText className="w-3.5 h-3.5 text-emerald-450" />
                manifest.json
              </span>
              <button
                onClick={() => copyToClipboard(manifestCode, "manifest")}
                className="text-slate-400 hover:text-white flex items-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer"
              >
                {copiedFile === "manifest" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400 animate-scaleIn" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy manifest</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-slate-300 max-h-[160px] leading-relaxed select-all">
              {manifestCode}
            </pre>
          </div>

          {/* content.js tab view */}
          <div className="bg-slate-950 border border-slate-900 rounded-xl overflow-hidden shadow-sm flex flex-col font-mono text-xs">
            <div className="border-b border-slate-900 px-4 py-2.5 flex justify-between items-center bg-slate-900 text-slate-400 font-sans select-none">
              <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                <FileText className="w-3.5 h-3.5 text-emerald-450" />
                content.js
              </span>
              <button
                onClick={() => copyToClipboard(contentJsCode, "content")}
                className="text-slate-400 hover:text-white flex items-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer"
              >
                {copiedFile === "content" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400 animate-scaleIn" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy file</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-slate-300 max-h-[160px] leading-relaxed select-all">
              {contentJsCode}
            </pre>
          </div>

          {/* popup.html tab view */}
          <div className="bg-slate-950 border border-slate-900 rounded-xl overflow-hidden shadow-sm flex flex-col font-mono text-xs">
            <div className="border-b border-slate-900 px-4 py-2.5 flex justify-between items-center bg-slate-900 text-slate-400 font-sans select-none">
              <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                <FileText className="w-3.5 h-3.5 text-emerald-450" />
                popup.html
              </span>
              <button
                onClick={() => copyToClipboard(popupHtmlCode, "popup")}
                className="text-slate-400 hover:text-white flex items-center gap-1 text-[11px] font-semibold transition-colors cursor-pointer"
              >
                {copiedFile === "popup" ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400 animate-scaleIn" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy file</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-slate-300 max-h-[160px] leading-relaxed select-all">
              {popupHtmlCode}
            </pre>
          </div>

        </div>

      </div>

    </div>
  );
}
