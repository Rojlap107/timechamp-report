import { categorizeApp } from "./categories";
import {
  TimeChampRecord,
  ProcessedRecord,
  EmployeeSummary,
  TeamSummary,
  AppUsage,
  CategoryUsage,
  HourlyActivity,
} from "./types";

export function parseAndEnrichRecords(raw: TimeChampRecord[]): ProcessedRecord[] {
  return raw.map((record) => {
    const startTime = new Date(record.minTime);
    return {
      ...record,
      date: record.minTime.substring(0, 10),
      hour: startTime.getHours(),
      category: categorizeApp(record.description, record.title),
      startTime,
      endTime: new Date(record.maxTime),
    };
  });
}

export function getAppUsage(records: ProcessedRecord[]): AppUsage[] {
  const totalSeconds = records.reduce((sum, r) => sum + r.spentTimeInSec, 0);
  const appMap = new Map<
    string,
    { seconds: number; titles: Set<string>; category: string; types: Set<string> }
  >();

  for (const r of records) {
    const existing = appMap.get(r.description);
    if (existing) {
      existing.seconds += r.spentTimeInSec;
      existing.titles.add(r.title);
      existing.types.add(r.applicationTypeName);
    } else {
      appMap.set(r.description, {
        seconds: r.spentTimeInSec,
        titles: new Set([r.title]),
        category: r.category,
        types: new Set([r.applicationTypeName]),
      });
    }
  }

  return Array.from(appMap.entries())
    .map(([description, data]) => ({
      description,
      category: data.category as ProcessedRecord["category"],
      totalSeconds: data.seconds,
      percentage: totalSeconds > 0 ? (data.seconds / totalSeconds) * 100 : 0,
      type: (data.types.size > 1 ? "Mixed" : data.types.values().next().value) as AppUsage["type"],
      sampleTitles: Array.from(data.titles).slice(0, 5),
    }))
    .sort((a, b) => b.totalSeconds - a.totalSeconds);
}

export function getCategoryUsage(records: ProcessedRecord[]): CategoryUsage[] {
  const totalSeconds = records.reduce((sum, r) => sum + r.spentTimeInSec, 0);
  const catMap = new Map<string, { seconds: number; apps: Set<string> }>();

  for (const r of records) {
    const existing = catMap.get(r.category);
    if (existing) {
      existing.seconds += r.spentTimeInSec;
      existing.apps.add(r.description);
    } else {
      catMap.set(r.category, {
        seconds: r.spentTimeInSec,
        apps: new Set([r.description]),
      });
    }
  }

  return Array.from(catMap.entries())
    .map(([category, data]) => ({
      category: category as ProcessedRecord["category"],
      totalSeconds: data.seconds,
      percentage: totalSeconds > 0 ? (data.seconds / totalSeconds) * 100 : 0,
      apps: Array.from(data.apps),
    }))
    .sort((a, b) => b.totalSeconds - a.totalSeconds);
}

export function getHourlyActivity(records: ProcessedRecord[]): HourlyActivity[] {
  const hours: HourlyActivity[] = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    totalSeconds: 0,
    productiveSeconds: 0,
    neutralSeconds: 0,
  }));

  for (const r of records) {
    const h = hours[r.hour];
    h.totalSeconds += r.spentTimeInSec;
    if (r.applicationTypeName === "Productive") {
      h.productiveSeconds += r.spentTimeInSec;
    } else {
      h.neutralSeconds += r.spentTimeInSec;
    }
  }

  return hours;
}

export function buildEmployeeSummary(
  employeeNumber: string,
  records: ProcessedRecord[]
): EmployeeSummary {
  const empRecords = records.filter((r) => r.employeeNumber === employeeNumber);
  const totalSeconds = empRecords.reduce((sum, r) => sum + r.spentTimeInSec, 0);
  const productiveSeconds = empRecords
    .filter((r) => r.applicationTypeName === "Productive")
    .reduce((sum, r) => sum + r.spentTimeInSec, 0);
  const neutralSeconds = totalSeconds - productiveSeconds;
  const dates = [...new Set(empRecords.map((r) => r.date))].sort();

  return {
    employeeNumber,
    employeeName: empRecords[0]?.employeeName || "Unknown",
    totalSeconds,
    productiveSeconds,
    neutralSeconds,
    productivityPercent: totalSeconds > 0 ? (productiveSeconds / totalSeconds) * 100 : 0,
    dates,
    topApps: getAppUsage(empRecords),
    topCategories: getCategoryUsage(empRecords),
    hourlyActivity: getHourlyActivity(empRecords),
  };
}

export function buildTeamSummary(records: ProcessedRecord[]): TeamSummary {
  const employeeNumbers = [...new Set(records.map((r) => r.employeeNumber))];
  const employees = employeeNumbers.map((num) => buildEmployeeSummary(num, records));
  const totalSeconds = records.reduce((sum, r) => sum + r.spentTimeInSec, 0);
  const productiveSeconds = records
    .filter((r) => r.applicationTypeName === "Productive")
    .reduce((sum, r) => sum + r.spentTimeInSec, 0);
  const dates = [...new Set(records.map((r) => r.date))].sort();

  return {
    totalEmployees: employeeNumbers.length,
    totalSeconds,
    totalProductiveSeconds: productiveSeconds,
    totalNeutralSeconds: totalSeconds - productiveSeconds,
    dateRange: {
      start: dates[0] || "",
      end: dates[dates.length - 1] || "",
    },
    employees,
    topAppsAcrossTeam: getAppUsage(records),
    topCategoriesAcrossTeam: getCategoryUsage(records),
  };
}
