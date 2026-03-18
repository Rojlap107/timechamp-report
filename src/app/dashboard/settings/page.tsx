"use client";

import { useState } from "react";
import { useData } from "@/lib/dataStore";

export default function SettingsPage() {
  const { state, updateSettings } = useData();
  const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");
  const [testMessage, setTestMessage] = useState("");

  const testConnection = async () => {
    if (!state.settings.geminiApiKey) {
      setTestStatus("error");
      setTestMessage("Please enter an API key first.");
      return;
    }
    setTestStatus("testing");
    try {
      const res = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: state.settings.geminiApiKey,
          model: state.settings.geminiModel,
          prompt: "Say 'API connection successful' in exactly those words.",
        }),
      });
      const data = await res.json();
      if (res.ok && data.report) {
        setTestStatus("success");
        setTestMessage("Connection successful! Gemini API is working.");
      } else {
        setTestStatus("error");
        setTestMessage(data.error || "Connection failed.");
      }
    } catch (e) {
      setTestStatus("error");
      setTestMessage("Network error. Please check your connection.");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">Settings</h1>

      <div className="max-w-xl">
        {/* Gemini API Key */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
          <h2 className="text-lg font-semibold mb-1">Gemini API Configuration</h2>
          <p className="text-sm text-slate-400 mb-4">
            Enter your Google Gemini API key to enable AI report generation. Your key is stored locally in your browser.
          </p>

          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">API Key</label>
            <input
              type="password"
              value={state.settings.geminiApiKey}
              onChange={(e) => updateSettings({ geminiApiKey: e.target.value })}
              placeholder="Enter your Gemini API key"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">Model</label>
            <select
              value={state.settings.geminiModel}
              onChange={(e) => updateSettings({ geminiModel: e.target.value })}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="gemini-3-flash-preview">Gemini 3 Flash (Fast, recommended)</option>
              <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Most advanced)</option>
              <option value="gemini-3.1-flash-lite-preview">Gemini 3.1 Flash Lite (Budget-friendly)</option>
              <option value="gemini-2.5-flash">Gemini 2.5 Flash (Stable)</option>
              <option value="gemini-2.5-pro">Gemini 2.5 Pro (Stable)</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={testConnection}
              disabled={testStatus === "testing"}
              className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              {testStatus === "testing" ? "Testing..." : "Test Connection"}
            </button>
            {testStatus !== "idle" && testStatus !== "testing" && (
              <span className={`text-sm ${testStatus === "success" ? "text-green-600" : "text-red-600"}`}>
                {testMessage}
              </span>
            )}
          </div>
        </div>

        {/* Data Info */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold mb-3">Loaded Data</h2>
          <div className="text-sm text-slate-600 space-y-2">
            <p>Files loaded: <span className="font-semibold">{state.files.length}</span></p>
            <p>Total records: <span className="font-semibold">{state.records.length}</span></p>
            <p>Employees: <span className="font-semibold">{state.teamSummary?.totalEmployees || 0}</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
