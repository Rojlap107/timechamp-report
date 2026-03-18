"use client";

import { useState } from "react";
import { useData } from "@/lib/dataStore";
import { getHourlyActivity } from "@/lib/processor";
import { formatTime, formatHour } from "@/lib/formatters";
import { CATEGORY_COLORS } from "@/lib/categories";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Legend,
} from "recharts";

export default function TimelinePage() {
  const { state } = useData();
  const team = state.teamSummary;
  const [selectedEmployee, setSelectedEmployee] = useState<string>("all");

  if (!team) return <div className="text-slate-400">No data loaded.</div>;

  const records = selectedEmployee === "all"
    ? state.records
    : state.records.filter((r) => r.employeeNumber === selectedEmployee);

  const hourly = getHourlyActivity(records);

  const chartData = hourly.map((h) => ({
    hour: formatHour(h.hour),
    productive: Math.round(h.productiveSeconds / 60 * 10) / 10,
    neutral: Math.round(h.neutralSeconds / 60 * 10) / 10,
    total: Math.round(h.totalSeconds / 60 * 10) / 10,
  }));

  // Build heatmap data: employee x hour
  const heatmapData = team.employees.map((emp) => ({
    name: emp.employeeName,
    hours: emp.hourlyActivity,
  }));

  const maxHeatmapValue = Math.max(
    ...heatmapData.flatMap((d) => d.hours.map((h) => h.totalSeconds)),
    1
  );

  // Category over time
  const categoryHourly: Record<string, number[]> = {};
  for (const r of records) {
    if (!categoryHourly[r.category]) {
      categoryHourly[r.category] = new Array(24).fill(0);
    }
    categoryHourly[r.category][r.hour] += r.spentTimeInSec;
  }

  const categoryChartData = Array.from({ length: 24 }, (_, i) => {
    const entry: Record<string, number | string> = { hour: formatHour(i) };
    for (const cat of Object.keys(categoryHourly)) {
      entry[cat] = Math.round(categoryHourly[cat][i] / 60 * 10) / 10;
    }
    return entry;
  }).filter((d) => Object.values(d).some((v) => typeof v === "number" && v > 0));

  const activeCategories = Object.keys(categoryHourly).filter((cat) =>
    categoryHourly[cat].some((v) => v > 0)
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Timeline</h1>
        <select
          value={selectedEmployee}
          onChange={(e) => setSelectedEmployee(e.target.value)}
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="all">All Employees</option>
          {team.employees.map((emp) => (
            <option key={emp.employeeNumber} value={emp.employeeNumber}>
              {emp.employeeName}
            </option>
          ))}
        </select>
      </div>

      {/* Activity Over Hours */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
        <h2 className="text-lg font-semibold mb-4">Activity Over Hours (minutes)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
            <YAxis />
            <Tooltip formatter={(v) => `${v} min`} />
            <Legend />
            <Area type="monotone" dataKey="productive" stackId="1" fill="#10b981" stroke="#10b981" fillOpacity={0.6} name="Productive" />
            <Area type="monotone" dataKey="neutral" stackId="1" fill="#f59e0b" stroke="#f59e0b" fillOpacity={0.6} name="Neutral" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Category Stacked Area */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
        <h2 className="text-lg font-semibold mb-4">Category Activity Over Time (minutes)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={categoryChartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
            <YAxis />
            <Tooltip formatter={(v) => `${v} min`} />
            <Legend />
            {activeCategories.map((cat) => (
              <Area
                key={cat}
                type="monotone"
                dataKey={cat}
                stackId="1"
                fill={CATEGORY_COLORS[cat as keyof typeof CATEGORY_COLORS] || "#94a3b8"}
                stroke={CATEGORY_COLORS[cat as keyof typeof CATEGORY_COLORS] || "#94a3b8"}
                fillOpacity={0.7}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Employee Heatmap */}
      {team.employees.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-lg font-semibold mb-4">Employee Activity Heatmap</h2>
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              {/* Hour labels */}
              <div className="flex ml-32 mb-1">
                {Array.from({ length: 24 }, (_, i) => (
                  <div key={i} className="flex-1 text-center text-[10px] text-slate-400">
                    {i % 3 === 0 ? formatHour(i) : ""}
                  </div>
                ))}
              </div>
              {/* Rows */}
              {heatmapData.map((emp) => (
                <div key={emp.name} className="flex items-center mb-1">
                  <div className="w-32 text-xs text-slate-600 truncate pr-2 text-right">{emp.name}</div>
                  <div className="flex flex-1 gap-0.5">
                    {emp.hours.map((h, i) => {
                      const intensity = h.totalSeconds / maxHeatmapValue;
                      return (
                        <div
                          key={i}
                          className="flex-1 h-8 rounded-sm"
                          style={{
                            backgroundColor: intensity > 0
                              ? `rgba(59, 130, 246, ${Math.max(0.1, intensity)})`
                              : "#f1f5f9",
                          }}
                          title={`${emp.name} at ${formatHour(i)}: ${formatTime(h.totalSeconds)}`}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
              {/* Legend */}
              <div className="flex items-center justify-end mt-2 gap-2">
                <span className="text-xs text-slate-400">Less</span>
                {[0.1, 0.3, 0.5, 0.7, 1].map((opacity) => (
                  <div
                    key={opacity}
                    className="w-4 h-4 rounded-sm"
                    style={{ backgroundColor: `rgba(59, 130, 246, ${opacity})` }}
                  />
                ))}
                <span className="text-xs text-slate-400">More</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
