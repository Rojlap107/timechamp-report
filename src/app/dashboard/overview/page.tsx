"use client";

import { useData } from "@/lib/dataStore";
import { formatTime, formatPercent } from "@/lib/formatters";
import { CATEGORY_COLORS } from "@/lib/categories";
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Tooltip, Legend, CartesianGrid,
} from "recharts";

function StatCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <p className="text-sm text-slate-500 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${color || "text-foreground"}`}>{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    </div>
  );
}

const PROD_COLORS = ["#10b981", "#f59e0b"];

export default function OverviewPage() {
  const { state } = useData();
  const team = state.teamSummary;

  if (!team) return <div className="text-slate-400">No data loaded.</div>;

  const productivityPercent = team.totalSeconds > 0
    ? (team.totalProductiveSeconds / team.totalSeconds) * 100
    : 0;

  const avgHoursPerEmployee = team.totalEmployees > 0
    ? team.totalSeconds / team.totalEmployees / 3600
    : 0;

  const prodColor = productivityPercent >= 80 ? "text-green-600" : productivityPercent >= 50 ? "text-amber-600" : "text-red-600";

  const pieData = [
    { name: "Productive", value: team.totalProductiveSeconds },
    { name: "Neutral", value: team.totalNeutralSeconds },
  ];

  const topAppsData = team.topAppsAcrossTeam.slice(0, 10).map((app) => ({
    name: app.description.replace(".exe", ""),
    time: Math.round(app.totalSeconds / 60),
    category: app.category,
  }));

  const categoryData = team.topCategoriesAcrossTeam.map((cat) => ({
    name: cat.category,
    value: cat.totalSeconds,
    color: CATEGORY_COLORS[cat.category],
  }));

  const employeeData = team.employees.map((emp) => ({
    name: emp.employeeName.split(" ")[0],
    productive: Math.round(emp.productiveSeconds / 60),
    neutral: Math.round(emp.neutralSeconds / 60),
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">Team Overview</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Employees" value={String(team.totalEmployees)} />
        <StatCard label="Total Hours Tracked" value={formatTime(team.totalSeconds)} />
        <StatCard label="Productivity Rate" value={formatPercent(productivityPercent)} color={prodColor} />
        <StatCard label="Avg Hours / Employee" value={`${avgHoursPerEmployee.toFixed(1)}h`} />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Productivity Pie */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-lg font-semibold mb-4">Productivity Breakdown</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={110}
                dataKey="value"
                strokeWidth={2}
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={PROD_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatTime(Number(value))}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Category Donut */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-lg font-semibold mb-4">Time by Category</h2>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={110}
                dataKey="value"
                strokeWidth={2}
              >
                {categoryData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatTime(Number(value))}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Apps Bar Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-lg font-semibold mb-4">Top Applications (minutes)</h2>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={topAppsData} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" />
              <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `${v} min`} />
              <Bar dataKey="time" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Employee Comparison */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-lg font-semibold mb-4">Employee Comparison (minutes)</h2>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={employeeData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip formatter={(v) => `${v} min`} />
              <Legend />
              <Bar dataKey="productive" stackId="a" fill="#10b981" name="Productive" />
              <Bar dataKey="neutral" stackId="a" fill="#f59e0b" name="Neutral" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
