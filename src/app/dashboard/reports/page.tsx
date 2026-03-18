"use client";

import { useState } from "react";
import { useData } from "@/lib/dataStore";
import { ReportType } from "@/lib/types";
import {
  buildIndividualReportPrompt,
  buildTeamReportPrompt,
  buildAllEmployeesReportPrompt,
} from "@/lib/reportPrompts";
import Markdown from "react-markdown";

export default function ReportsPage() {
  const { state } = useData();
  const team = state.teamSummary;
  const [reportType, setReportType] = useState<ReportType>("individual");
  const [selectedEmployee, setSelectedEmployee] = useState<string>("");
  const [report, setReport] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  if (!team) return <div className="text-slate-400">No data loaded.</div>;

  const generateReport = async () => {
    if (!state.settings.geminiApiKey) {
      setError("Please set your Gemini API key in Settings first.");
      return;
    }

    if (reportType === "individual" && !selectedEmployee) {
      setError("Please select an employee.");
      return;
    }

    setLoading(true);
    setError("");
    setReport("");

    let prompt = "";

    if (reportType === "individual") {
      const emp = state.employeeSummaries.get(selectedEmployee);
      if (!emp) {
        setError("Employee not found.");
        setLoading(false);
        return;
      }
      prompt = buildIndividualReportPrompt(emp);
    } else if (reportType === "team") {
      prompt = buildTeamReportPrompt(team);
    } else {
      const employees = Array.from(state.employeeSummaries.values());
      prompt = buildAllEmployeesReportPrompt(team, employees);
    }

    try {
      const res = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: state.settings.geminiApiKey,
          model: state.settings.geminiModel,
          prompt,
        }),
      });

      const data = await res.json();
      if (res.ok && data.report) {
        setReport(data.report);
      } else {
        setError(data.error || "Failed to generate report.");
      }
    } catch (e) {
      setError("Network error. Please check your connection.");
    }

    setLoading(false);
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadAsHtml = () => {
    const htmlContent = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Productivity Report</title>
<style>
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; color: #333; }
h1 { color: #1e293b; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; }
h2 { color: #334155; margin-top: 24px; }
h3 { color: #475569; }
table { border-collapse: collapse; width: 100%; margin: 16px 0; }
th, td { border: 1px solid #e2e8f0; padding: 8px 12px; text-align: left; }
th { background: #f8fafc; font-weight: 600; }
tr:nth-child(even) { background: #f8fafc; }
code { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; }
</style></head><body>${report.replace(/\n/g, "<br>")}</body></html>`;

    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `productivity-report-${new Date().toISOString().split("T")[0]}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reportTypes: { type: ReportType; label: string; desc: string; icon: string }[] = [
    {
      type: "individual",
      label: "Individual Report",
      desc: "Detailed report for a single employee",
      icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
    },
    {
      type: "team",
      label: "Team Report",
      desc: "Summary report for the entire team",
      icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
    },
    {
      type: "all-employees",
      label: "All Employees Report",
      desc: "Individual sections for every employee",
      icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">AI Report Generation</h1>

      {/* Report Type Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {reportTypes.map((rt) => (
          <button
            key={rt.type}
            onClick={() => { setReportType(rt.type); setReport(""); setError(""); }}
            className={`text-left p-4 rounded-xl border-2 transition-all ${
              reportType === rt.type
                ? "border-primary bg-primary-light"
                : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <svg className={`w-6 h-6 mb-2 ${reportType === rt.type ? "text-primary" : "text-slate-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={rt.icon} />
            </svg>
            <p className="font-semibold text-foreground">{rt.label}</p>
            <p className="text-xs text-slate-400 mt-1">{rt.desc}</p>
          </button>
        ))}
      </div>

      {/* Employee Selection (for individual reports) */}
      {reportType === "individual" && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-1">Select Employee</label>
          <select
            value={selectedEmployee}
            onChange={(e) => setSelectedEmployee(e.target.value)}
            className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white w-full max-w-sm"
          >
            <option value="">-- Select an employee --</option>
            {team.employees.map((emp) => (
              <option key={emp.employeeNumber} value={emp.employeeNumber}>
                {emp.employeeName} ({emp.employeeNumber})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Generate Button */}
      <div className="mb-6">
        <button
          onClick={generateReport}
          disabled={loading}
          className="bg-primary hover:bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Generating Report...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Generate Report
            </>
          )}
        </button>
        {!state.settings.geminiApiKey && (
          <p className="text-xs text-amber-600 mt-2">
            You need to configure your Gemini API key in Settings before generating reports.
          </p>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {/* Report Output */}
      {report && (
        <div className="bg-white rounded-xl border border-slate-200">
          {/* Report Header */}
          <div className="flex items-center justify-between px-6 py-3 border-b border-slate-200">
            <h2 className="font-semibold text-foreground">Generated Report</h2>
            <div className="flex gap-2">
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
                {copied ? "Copied!" : "Copy"}
              </button>
              <button
                onClick={downloadAsHtml}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download HTML
              </button>
            </div>
          </div>
          {/* Report Content */}
          <div className="p-6 prose prose-sm prose-slate max-w-none [&_table]:w-full [&_table]:border-collapse [&_th]:bg-slate-50 [&_th]:border [&_th]:border-slate-200 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_td]:border [&_td]:border-slate-200 [&_td]:px-3 [&_td]:py-2 [&_h1]:text-xl [&_h2]:text-lg [&_h3]:text-base">
            <Markdown>{report}</Markdown>
          </div>
        </div>
      )}
    </div>
  );
}
