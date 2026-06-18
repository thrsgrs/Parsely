/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Candidate } from "../types";
import { 
  Search, 
  Trash2, 
  Download, 
  Edit3, 
  Check, 
  X, 
  Filter, 
  RefreshCw, 
  FileSpreadsheet, 
  AlertCircle,
  ChevronDown
} from "lucide-react";

interface CandidateTableProps {
  candidates: Candidate[];
  onDelete: (id: string) => void;
  onUpdate: (id: string, updatedData: Partial<Candidate>) => void;
  onRefresh: () => void;
  loading: boolean;
}

export default function CandidateTable({ 
  candidates, 
  onDelete, 
  onUpdate, 
  onRefresh, 
  loading 
}: CandidateTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedJobFilter, setSelectedJobFilter] = useState("All");
  const [selectedSchoolFilter, setSelectedSchoolFilter] = useState("All");
  const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
  
  // Cell editing state
  const [editingCell, setEditingCell] = useState<{ id: string; field: keyof Candidate } | null>(null);
  const [editValue, setEditValue] = useState("");

  // Table cell inline editing handler
  const startEdit = (id: string, field: keyof Candidate, value: string) => {
    setEditingCell({ id, field });
    setEditValue(value);
  };

  const cancelEdit = () => {
    setEditingCell(null);
    setEditValue("");
  };

  const saveEdit = (id: string, field: keyof Candidate) => {
    onUpdate(id, { [field]: editValue });
    setEditingCell(null);
    setEditValue("");
  };

  // Extract all unique jobs and schools for filter select menus
  const uniqueJobs = useMemo(() => {
    const jobs = candidates.map(c => c.job);
    return ["All", ...Array.from(new Set(jobs))];
  }, [candidates]);

  const uniqueSchools = useMemo(() => {
    const schools = candidates.map(c => c.school);
    return ["All", ...Array.from(new Set(schools))];
  }, [candidates]);

  // Search & Filter Logic (Name, Job, or School, as requested by PRD)
  const filteredCandidates = useMemo(() => {
    return candidates.filter(candidate => {
      const matchSearch = 
        candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        candidate.job.toLowerCase().includes(searchTerm.toLowerCase()) ||
        candidate.school.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchJob = selectedJobFilter === "All" || candidate.job === selectedJobFilter;
      const matchSchool = selectedSchoolFilter === "All" || candidate.school === selectedSchoolFilter;

      return matchSearch && matchJob && matchSchool;
    });
  }, [candidates, searchTerm, selectedJobFilter, selectedSchoolFilter]);

  // Checkbox Selection Handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedCandidates(filteredCandidates.map(c => c.id));
    } else {
      setSelectedCandidates([]);
    }
  };

  const handleSelectCandidate = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedCandidates(prev => [...prev, id]);
    } else {
      setSelectedCandidates(prev => prev.filter(item => item !== id));
    }
  };

  // Bulked action export to CSV
  const handleExport = (exportSelectedOnly: boolean) => {
    const listToExport = exportSelectedOnly 
      ? candidates.filter(c => selectedCandidates.includes(c.id))
      : filteredCandidates;

    if (listToExport.length === 0) {
      alert("No candidates selected or available for export.");
      return;
    }

    // CSV Headers matching the 10 data fields
    const headers = [
      "Applicant ID No",
      "Candidate Name",
      "Sourced From",
      "Assigned Job",
      "Birthday (Bday)",
      "Address Location",
      "Work Experience History",
      "Academic School",
      "College Degree & Course",
      "Contact Channels",
      "Date Parsed"
    ];

    // Build row blocks
    const csvRows = [
      headers.join(","), // Headers index
      ...listToExport.map(c => {
        return [
          `"${(c.id || '').replace(/"/g, '""')}"`,
          `"${(c.name || '').replace(/"/g, '""')}"`,
          `"${(c.source || '').replace(/"/g, '""')}"`,
          `"${(c.job || '').replace(/"/g, '""')}"`,
          `"${(c.birthday || '').replace(/"/g, '""')}"`,
          `"${(c.address || '').replace(/"/g, '""')}"`,
          `"${(c.workExperience || '').replace(/"/g, '""')}"`,
          `"${(c.school || '').replace(/"/g, '""')}"`,
          `"${(c.collegeDegreeAndCourse || '').replace(/"/g, '""')}"`,
          `"${(c.contactInfo || '').replace(/"/g, '""')}"`,
          `"${(c.dateAdded || '').replace(/"/g, '""')}"`
        ].join(",");
      })
    ];

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Parsely_Candidates_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden" id="candidate-workspace-dashboard">
      {/* Search and Filters Bar */}
      <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              id="dashboard-search-candidates"
              type="text"
              placeholder="Search by Name, Job, or School..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-white placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/30 transition-all font-sans"
            />
          </div>
          
          <button 
            onClick={onRefresh}
            className="p-2 border border-slate-200 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title="Refresh candidates"
            id="btn-refresh-candidates"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Quick Filter Selects */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-slate-500 text-xs font-semibold">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            FILTERS:
          </div>
          
          <select
            id="filter-by-job"
            value={selectedJobFilter}
            onChange={(e) => setSelectedJobFilter(e.target.value)}
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 font-medium focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Jobs</option>
            {uniqueJobs.filter(j => j !== "All").map(job => (
              <option key={job} value={job}>{job}</option>
            ))}
          </select>

          <select
            id="filter-by-school"
            value={selectedSchoolFilter}
            onChange={(e) => setSelectedSchoolFilter(e.target.value)}
            className="px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-white text-slate-700 font-medium focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Schools</option>
            {uniqueSchools.filter(s => s !== "All").map(school => (
              <option key={school} value={school}>{school}</option>
            ))}
          </select>

          {/* Export CSV Panel */}
          <div className="flex gap-2">
            <button
              onClick={() => handleExport(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 text-slate-750 hover:bg-slate-50 rounded-lg text-xs font-semibold transition-colors"
              id="btn-export-all-candidates"
            >
              <Download className="w-3.5 h-3.5" />
              Export All CSV
            </button>
            <button
              onClick={() => handleExport(true)}
              disabled={selectedCandidates.length === 0}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedCandidates.length > 0 
                  ? "bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer shadow-xs" 
                  : "bg-slate-100 text-slate-400 cursor-not-allowed"
              }`}
              id="btn-export-selected-candidates"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Export Selected ({selectedCandidates.length})
            </button>
          </div>
        </div>
      </div>

      {/* Info notice about inline editing */}
      <div className="bg-emerald-50/50 text-emerald-800 text-xs px-5 py-2.5 flex items-center gap-2 border-b border-emerald-100/30">
        <AlertCircle className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>💡 <strong>Quick Fix Mode:</strong> Double-click any candidate card cell to edit and instantly correct any parser errors. Changes are saved server-side.</span>
      </div>

      {/* Mobile-Friendly Column Cards & Desktop Beautiful Table */}
      <div className="overflow-x-auto w-full">
        {filteredCandidates.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            <p className="font-semibold text-lg text-slate-500 mb-1">No candidate data found</p>
            <p className="text-sm max-w-sm mx-auto">
              {searchTerm || selectedJobFilter !== "All" || selectedSchoolFilter !== "All"
                ? "Try adjusting your search keywords or active filters to locate your candidate."
                : "Your workspace is empty! Hop over to the JobStreet Simulator tab to parse mock candidates instantly, or integrate the actual extension."}
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse" id="workspace-candidate-grid-table">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider select-none">
                <th className="py-4 px-4 text-center w-12">
                  <input
                    type="checkbox"
                    checked={filteredCandidates.length > 0 && selectedCandidates.length === filteredCandidates.length}
                    onChange={handleSelectAll}
                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer w-4 h-4"
                    id="checkbox-select-all"
                  />
                </th>
                <th className="py-4 px-5">Candidate Name</th>
                <th className="py-4 px-5">Applicant ID No</th>
                <th className="py-4 px-5">Job Considered</th>
                <th className="py-4 px-5">College Degree & Course</th>
                <th className="py-4 px-5">Most Recent School</th>
                <th className="py-4 px-5">Work Experience</th>
                <th className="py-4 px-5">Birthday</th>
                <th className="py-4 px-5">Location</th>
                <th className="py-4 px-5">Contact Details</th>
                <th className="py-4 px-4 text-right w-20">Actions</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-slate-100 text-sm h-full">
              {filteredCandidates.map(candidate => (
                <tr 
                  key={candidate.id} 
                  className={`hover:bg-slate-50/50 transition-colors ${
                    selectedCandidates.includes(candidate.id) ? "bg-emerald-50/20" : ""
                  }`}
                  id={`candidate-row-${candidate.id}`}
                >
                  {/* Select row checkbox */}
                  <td className="py-3 px-4 text-center">
                    <input
                      type="checkbox"
                      checked={selectedCandidates.includes(candidate.id)}
                      onChange={(e) => handleSelectCandidate(candidate.id, e.target.checked)}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer w-4 h-4"
                      id={`checkbox-select-candidate-${candidate.id}`}
                    />
                  </td>

                  {/* Name field (with source tag) */}
                  <td className="py-3 px-5 font-semibold text-slate-800">
                    <div className="flex flex-col gap-0.5">
                      {editingCell?.id === candidate.id && editingCell?.field === "name" ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && saveEdit(candidate.id, "name")}
                            className="p-1 text-xs border border-emerald-500 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
                            autoFocus
                          />
                          <button onClick={() => saveEdit(candidate.id, "name")} className="p-0.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded">
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div 
                          onDoubleClick={() => startEdit(candidate.id, "name", candidate.name)}
                          className="flex items-center gap-1.5 cursor-pointer title-container group hover:text-emerald-700"
                        >
                          <span className="truncate max-w-[150px]">{candidate.name}</span>
                          <Edit3 className="w-3 h-3 text-slate-300 group-hover:text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      )}
                      <span className="inline-flex self-start items-center bg-sky-55/70 border border-sky-100 text-sky-800 rounded-full px-2 py-0.2 text-[10px] font-bold">
                        {candidate.source}
                      </span>
                    </div>
                  </td>

                  {/* ID Field */}
                  <td className="py-3 px-5 font-mono text-xs text-slate-600">
                    {editingCell?.id === candidate.id && editingCell?.field === "id" ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && saveEdit(candidate.id, "id")}
                          className="p-1 w-20 text-xs border border-emerald-500 rounded font-mono"
                          autoFocus
                        />
                        <button onClick={() => saveEdit(candidate.id, "id")} className="p-0.5 bg-emerald-600 text-white rounded">
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div 
                        onDoubleClick={() => startEdit(candidate.id, "id", candidate.id)}
                        className="flex items-center gap-1 cursor-pointer group font-mono hover:text-emerald-700"
                      >
                        <span>{candidate.id}</span>
                        <Edit3 className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100" />
                      </div>
                    )}
                  </td>

                  {/* Job Field */}
                  <td className="py-3 px-5 text-slate-700">
                    {editingCell?.id === candidate.id && editingCell?.field === "job" ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && saveEdit(candidate.id, "job")}
                          className="p-1 text-xs border border-emerald-500 rounded font-sans"
                          autoFocus
                        />
                        <button onClick={() => saveEdit(candidate.id, "job")} className="p-0.5 bg-emerald-600 text-white rounded">
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div 
                        onDoubleClick={() => startEdit(candidate.id, "job", candidate.job)}
                        className="flex items-center gap-1 cursor-pointer group hover:text-emerald-700 font-semibold text-slate-700"
                      >
                        <span>{candidate.job}</span>
                        <Edit3 className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100" />
                      </div>
                    )}
                  </td>

                  {/* Degree/Course Field */}
                  <td className="py-3 px-5 text-slate-600">
                    {editingCell?.id === candidate.id && editingCell?.field === "collegeDegreeAndCourse" ? (
                      <div className="flex items-center gap-1">
                        <textarea
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="p-1 text-xs border border-emerald-500 rounded font-sans w-40 h-16"
                          autoFocus
                        />
                        <div className="flex flex-col gap-1">
                          <button onClick={() => saveEdit(candidate.id, "collegeDegreeAndCourse")} className="p-0.5 bg-emerald-600 text-white rounded">
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={cancelEdit} className="p-0.5 bg-slate-300 text-slate-700 rounded">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div 
                        onDoubleClick={() => startEdit(candidate.id, "collegeDegreeAndCourse", candidate.collegeDegreeAndCourse)}
                        className="flex items-center gap-1 cursor-pointer group hover:text-emerald-700"
                      >
                        <span className="truncate max-w-[140px]" title={candidate.collegeDegreeAndCourse}>{candidate.collegeDegreeAndCourse}</span>
                        <Edit3 className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100" />
                      </div>
                    )}
                  </td>

                  {/* School Field */}
                  <td className="py-3 px-5 text-slate-600">
                    {editingCell?.id === candidate.id && editingCell?.field === "school" ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && saveEdit(candidate.id, "school")}
                          className="p-1 text-xs border border-emerald-500 rounded w-36"
                          autoFocus
                        />
                        <button onClick={() => saveEdit(candidate.id, "school")} className="p-0.5 bg-emerald-600 text-white rounded">
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div 
                        onDoubleClick={() => startEdit(candidate.id, "school", candidate.school)}
                        className="flex items-center gap-1 cursor-pointer group hover:text-emerald-700"
                      >
                        <span className="truncate max-w-[140px]" title={candidate.school}>{candidate.school}</span>
                        <Edit3 className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100" />
                      </div>
                    )}
                  </td>

                  {/* Work Experience */}
                  <td className="py-3 px-5 text-slate-600 font-sans">
                    {editingCell?.id === candidate.id && editingCell?.field === "workExperience" ? (
                      <div className="flex items-center gap-1">
                        <textarea
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="p-1 text-xs border border-emerald-500 rounded font-sans w-56 h-20"
                          autoFocus
                        />
                        <div className="flex flex-col gap-1">
                          <button onClick={() => saveEdit(candidate.id, "workExperience")} className="p-0.5 bg-emerald-600 text-white rounded">
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={cancelEdit} className="p-0.5 bg-slate-200 text-slate-700 rounded">
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div 
                        onDoubleClick={() => startEdit(candidate.id, "workExperience", candidate.workExperience)}
                        className="flex items-center gap-1.5 cursor-pointer group hover:text-emerald-700 max-w-[200px]"
                      >
                        <p className="whitespace-pre-line text-xs font-sans line-clamp-2 text-slate-550 leading-snug">
                          {candidate.workExperience || "No experience details"}
                        </p>
                        <Edit3 className="w-3 h-3 text-slate-300 shrink-0 opacity-0 group-hover:opacity-100" />
                      </div>
                    )}
                  </td>

                  {/* Birthday Field */}
                  <td className="py-3 px-5 text-xs text-slate-600 font-mono">
                    {editingCell?.id === candidate.id && editingCell?.field === "birthday" ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && saveEdit(candidate.id, "birthday")}
                          className="p-1 w-24 text-xs border border-emerald-500 rounded font-mono"
                          placeholder="YYYY-MM-DD"
                          autoFocus
                        />
                        <button onClick={() => saveEdit(candidate.id, "birthday")} className="p-0.5 bg-emerald-600 text-white rounded">
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div 
                        onDoubleClick={() => startEdit(candidate.id, "birthday", candidate.birthday)}
                        className="flex items-center gap-1 cursor-pointer group hover:text-emerald-700"
                      >
                        <span>{candidate.birthday}</span>
                        <Edit3 className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100" />
                      </div>
                    )}
                  </td>

                  {/* Address Field */}
                  <td className="py-3 px-5 text-slate-600">
                    {editingCell?.id === candidate.id && editingCell?.field === "address" ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && saveEdit(candidate.id, "address")}
                          className="p-1 text-xs border border-emerald-500 rounded w-36"
                          autoFocus
                        />
                        <button onClick={() => saveEdit(candidate.id, "address")} className="p-0.5 bg-emerald-600 text-white rounded">
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div 
                        onDoubleClick={() => startEdit(candidate.id, "address", candidate.address)}
                        className="flex items-center gap-1 cursor-pointer group hover:text-emerald-700"
                      >
                        <span className="truncate max-w-[125px]" title={candidate.address}>{candidate.address}</span>
                        <Edit3 className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100" />
                      </div>
                    )}
                  </td>

                  {/* Contact Info */}
                  <td className="py-3 px-5 text-xs text-slate-600 font-sans">
                    {editingCell?.id === candidate.id && editingCell?.field === "contactInfo" ? (
                      <div className="flex items-center gap-1">
                        <textarea
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="p-1 text-xs border border-emerald-500 rounded w-44 h-14"
                          autoFocus
                        />
                        <button onClick={() => saveEdit(candidate.id, "contactInfo")} className="p-0.5 bg-emerald-600 text-white rounded">
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div 
                        onDoubleClick={() => startEdit(candidate.id, "contactInfo", candidate.contactInfo)}
                        className="flex items-center gap-1 cursor-pointer group hover:text-emerald-700"
                      >
                        <span className="truncate max-w-[140px]" title={candidate.contactInfo}>{candidate.contactInfo}</span>
                        <Edit3 className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100" />
                      </div>
                    )}
                  </td>

                  {/* Delete Option */}
                  <td className="py-3 px-4 text-right">
                    <button 
                      onClick={() => onDelete(candidate.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors focus:ring-2 focus:ring-red-100 focus:outline-none"
                      title="Delete profile"
                      id={`btn-delete-${candidate.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <div>
          Showing {filteredCandidates.length} of {candidates.length} candidate profiles in workspace
        </div>
        <div>
          {selectedCandidates.length > 0 && (
            <span>{selectedCandidates.length} rows selected</span>
          )}
        </div>
      </div>
    </div>
  );
}
