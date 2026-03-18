"use client";

import React, { createContext, useContext, useReducer, useCallback, useEffect } from "react";
import {
  ProcessedRecord,
  TeamSummary,
  EmployeeSummary,
  UploadedFile,
  AppSettings,
  TimeChampExport,
} from "./types";
import { parseAndEnrichRecords, buildTeamSummary, buildEmployeeSummary } from "./processor";

interface DataState {
  files: UploadedFile[];
  records: ProcessedRecord[];
  teamSummary: TeamSummary | null;
  employeeSummaries: Map<string, EmployeeSummary>;
  settings: AppSettings;
}

type Action =
  | { type: "ADD_RECORDS"; payload: { file: UploadedFile; records: ProcessedRecord[] } }
  | { type: "REMOVE_FILE"; payload: string }
  | { type: "CLEAR_ALL" }
  | { type: "UPDATE_SETTINGS"; payload: Partial<AppSettings> }
  | { type: "RECOMPUTE" };

const initialSettings: AppSettings = {
  geminiApiKey: "",
  geminiModel: "gemini-3-flash-preview",
};

const initialState: DataState = {
  files: [],
  records: [],
  teamSummary: null,
  employeeSummaries: new Map(),
  settings: initialSettings,
};

function recompute(state: DataState): DataState {
  if (state.records.length === 0) {
    return { ...state, teamSummary: null, employeeSummaries: new Map() };
  }
  const teamSummary = buildTeamSummary(state.records);
  const employeeSummaries = new Map<string, EmployeeSummary>();
  const employeeNumbers = [...new Set(state.records.map((r) => r.employeeNumber))];
  for (const num of employeeNumbers) {
    employeeSummaries.set(num, buildEmployeeSummary(num, state.records));
  }
  return { ...state, teamSummary, employeeSummaries };
}

function dataReducer(state: DataState, action: Action): DataState {
  switch (action.type) {
    case "ADD_RECORDS": {
      const existingIndex = state.files.findIndex(
        (f) => f.name === action.payload.file.name
      );
      let newFiles: UploadedFile[];
      let newRecords: ProcessedRecord[];
      if (existingIndex >= 0) {
        newFiles = [...state.files];
        newFiles[existingIndex] = action.payload.file;
        const oldFileName = state.files[existingIndex].name;
        newRecords = [
          ...state.records.filter(
            (r) =>
              !(
                r.employeeName === action.payload.file.employeeName &&
                r.date === action.payload.file.date
              )
          ),
          ...action.payload.records,
        ];
      } else {
        newFiles = [...state.files, action.payload.file];
        newRecords = [...state.records, ...action.payload.records];
      }
      return recompute({ ...state, files: newFiles, records: newRecords });
    }
    case "REMOVE_FILE": {
      const file = state.files.find((f) => f.name === action.payload);
      if (!file) return state;
      const newFiles = state.files.filter((f) => f.name !== action.payload);
      const newRecords = state.records.filter(
        (r) =>
          !(r.employeeName === file.employeeName && r.date === file.date)
      );
      return recompute({ ...state, files: newFiles, records: newRecords });
    }
    case "CLEAR_ALL":
      return { ...initialState, settings: state.settings };
    case "UPDATE_SETTINGS":
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case "RECOMPUTE":
      return recompute(state);
    default:
      return state;
  }
}

interface DataContextType {
  state: DataState;
  uploadFiles: (files: File[]) => Promise<{ success: number; errors: string[] }>;
  removeFile: (fileName: string) => void;
  clearAllData: () => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
}

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(dataReducer, initialState);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("timechamp-settings");
      if (saved) {
        dispatch({ type: "UPDATE_SETTINGS", payload: JSON.parse(saved) });
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("timechamp-settings", JSON.stringify(state.settings));
    } catch {}
  }, [state.settings]);

  const uploadFiles = useCallback(
    async (files: File[]): Promise<{ success: number; errors: string[] }> => {
      let success = 0;
      const errors: string[] = [];

      for (const file of files) {
        try {
          const text = await file.text();
          const parsed: TimeChampExport = JSON.parse(text);

          if (!parsed.data || !Array.isArray(parsed.data)) {
            errors.push(`${file.name}: Invalid format - missing "data" array`);
            continue;
          }

          if (parsed.data.length === 0) {
            errors.push(`${file.name}: No records found`);
            continue;
          }

          const first = parsed.data[0];
          if (!first.employeeNumber || first.spentTimeInSec === undefined) {
            errors.push(`${file.name}: Missing required fields`);
            continue;
          }

          const enriched = parseAndEnrichRecords(parsed.data);
          const employeeName = enriched[0].employeeName;
          const date = enriched[0].date;

          const uploadedFile: UploadedFile = {
            name: file.name,
            recordCount: enriched.length,
            employeeName,
            date,
            uploadedAt: new Date(),
          };

          dispatch({ type: "ADD_RECORDS", payload: { file: uploadedFile, records: enriched } });
          success++;
        } catch (e) {
          errors.push(`${file.name}: ${e instanceof Error ? e.message : "Parse error"}`);
        }
      }

      return { success, errors };
    },
    []
  );

  const removeFile = useCallback((fileName: string) => {
    dispatch({ type: "REMOVE_FILE", payload: fileName });
  }, []);

  const clearAllData = useCallback(() => {
    dispatch({ type: "CLEAR_ALL" });
  }, []);

  const updateSettings = useCallback((settings: Partial<AppSettings>) => {
    dispatch({ type: "UPDATE_SETTINGS", payload: settings });
  }, []);

  return (
    <DataContext.Provider
      value={{ state, uploadFiles, removeFile, clearAllData, updateSettings }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within DataProvider");
  return context;
}
