"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useData } from "@/lib/dataStore";

export default function Home() {
  const { state, uploadFiles, removeFile, clearAllData } = useData();
  const router = useRouter();
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const jsonFiles = Array.from(files).filter(
        (f) => f.name.endsWith(".json") || f.type === "application/json"
      );
      if (jsonFiles.length === 0) {
        setErrors(["Please upload JSON files only."]);
        return;
      }
      setUploading(true);
      setErrors([]);
      const result = await uploadFiles(jsonFiles);
      if (result.errors.length > 0) {
        setErrors(result.errors);
      }
      setUploading(false);
    },
    [uploadFiles]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-foreground">TimeChamp Dashboard</h1>
          </div>
          <p className="text-slate-500 text-lg">
            Upload your TimeChamp JSON exports to analyze employee productivity
          </p>
        </div>

        {/* Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer ${
            dragActive
              ? "border-primary bg-primary-light"
              : "border-slate-300 hover:border-primary hover:bg-slate-50"
          }`}
          onClick={() => document.getElementById("file-input")?.click()}
        >
          <input
            id="file-input"
            type="file"
            accept=".json,application/json"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(e.target.files)}
          />
          <svg className="w-12 h-12 mx-auto mb-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          {uploading ? (
            <p className="text-primary font-medium">Processing files...</p>
          ) : (
            <>
              <p className="text-slate-600 font-medium mb-1">
                Drag & drop your TimeChamp JSON files here
              </p>
              <p className="text-slate-400 text-sm">or click to browse files</p>
            </>
          )}
        </div>

        {/* Errors */}
        {errors.length > 0 && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            {errors.map((err, i) => (
              <p key={i} className="text-red-600 text-sm">{err}</p>
            ))}
          </div>
        )}

        {/* Uploaded Files */}
        {state.files.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-foreground">
                Uploaded Files ({state.files.length})
              </h2>
              <button
                onClick={clearAllData}
                className="text-sm text-red-500 hover:text-red-700"
              >
                Clear All
              </button>
            </div>
            <div className="space-y-2">
              {state.files.map((file) => (
                <div
                  key={file.name}
                  className="flex items-center justify-between bg-white rounded-lg border border-slate-200 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary-light rounded flex items-center justify-center">
                      <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{file.employeeName}</p>
                      <p className="text-xs text-slate-400">
                        {file.date} &middot; {file.recordCount} records &middot; {file.name}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeFile(file.name); }}
                    className="text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            <button
              onClick={() => router.push("/dashboard/overview")}
              className="mt-6 w-full bg-primary hover:bg-blue-600 text-white font-medium py-3 px-6 rounded-lg transition-colors text-lg"
            >
              Go to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
