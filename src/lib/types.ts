export interface TimeChampRecord {
  employeeNumber: string;
  employeeName: string;
  computer: string;
  applicationTypeName: "Productive" | "Neutral";
  minTrackedDateTime: string;
  maxTrackedDateTime: string;
  duration: string;
  title: string;
  description: string;
  totalCount: number;
  minTime: string;
  maxTime: string;
  spentTimeInSec: number;
  spentTimeInMs: number;
  isIdleTime: boolean;
}

export interface TimeChampExport {
  data: TimeChampRecord[];
}

export type AppCategory =
  | "CRM"
  | "Communication"
  | "Email"
  | "Phone"
  | "Browser"
  | "Documents"
  | "System"
  | "Time Tracking"
  | "Research"
  | "Other";

export interface ProcessedRecord extends TimeChampRecord {
  date: string;
  hour: number;
  category: AppCategory;
  startTime: Date;
  endTime: Date;
}

export interface EmployeeSummary {
  employeeNumber: string;
  employeeName: string;
  totalSeconds: number;
  productiveSeconds: number;
  neutralSeconds: number;
  productivityPercent: number;
  dates: string[];
  topApps: AppUsage[];
  topCategories: CategoryUsage[];
  hourlyActivity: HourlyActivity[];
}

export interface AppUsage {
  description: string;
  category: AppCategory;
  totalSeconds: number;
  percentage: number;
  type: "Productive" | "Neutral" | "Mixed";
  sampleTitles: string[];
}

export interface CategoryUsage {
  category: AppCategory;
  totalSeconds: number;
  percentage: number;
  apps: string[];
}

export interface HourlyActivity {
  hour: number;
  totalSeconds: number;
  productiveSeconds: number;
  neutralSeconds: number;
}

export interface TeamSummary {
  totalEmployees: number;
  totalSeconds: number;
  totalProductiveSeconds: number;
  totalNeutralSeconds: number;
  dateRange: { start: string; end: string };
  employees: EmployeeSummary[];
  topAppsAcrossTeam: AppUsage[];
  topCategoriesAcrossTeam: CategoryUsage[];
}

export type ReportType = "individual" | "team" | "all-employees";

export interface ReportRequest {
  type: ReportType;
  employeeNumber?: string;
  dateRange?: { start: string; end: string };
}

export interface AppSettings {
  geminiApiKey: string;
  geminiModel: string;
}

export interface UploadedFile {
  name: string;
  recordCount: number;
  employeeName: string;
  date: string;
  uploadedAt: Date;
}
