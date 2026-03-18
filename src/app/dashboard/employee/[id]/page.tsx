"use client";

import { use } from "react";
import { useData } from "@/lib/dataStore";
import { formatTime, formatPercent, formatHour } from "@/lib/formatters";
import { CATEGORY_COLORS } from "@/lib/categories";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, PieChart, Pie, Cell, Legend,
} from "recharts";

const PROD_COLORS = ["#10b981", "#f59e0b"];

export default function EmployeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { state } = useData();
  const emp = state.employeeSummaries.get(id);

  if (!emp) {
    return <div className="text-slate-400">Employee not found. ID: {id}</div>;
  }

  const prodColor = emp.productivityPercent >= 80 ? "text-green-600" : emp.productivityPercent >= 50 ? "text-amber-600" : "text-red-600";

  const hourlyData = emp.hourlyActivity
    .filter((h) => h.totalSeconds > 0)
    .map((h) => ({
      hour: formatHour(h.hour),
      productive: Math.round(h.productiveSeconds / 60 * 10) / 10,
      neutral: Math.round(h.neutralSeconds / 60 * 10) / 10,
    }));

  const pieData = [
    { name: "Productive", value: emp.productiveSeconds },
    { name: "Neutral", value: emp.neutralSeconds },
  ];

  const categoryData = emp.topCategories.map((cat) => ({
    name: cat.category,
    value: cat.totalSeconds,
    color: CATEGORY_COLORS[cat.category],
  }));

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="w-14 h-14 bg-primary-light rounded-full flex items-center justify-center">
          <span className="text-primary font-bold text-lg">
            {emp.employeeName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
          </span>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{emp.employeeName}</h1>
          <p className="text-slate-400 text-sm">{emp.employeeNumber} &middot; {emp.dates.join(", ")}</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Total Time</p>
          <p className="text-2xl font-bold">{formatTime(emp.totalSeconds)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Productivity</p>
          <p className={`text-2xl font-bold ${prodColor}`}>{formatPercent(emp.productivityPercent)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Top Category</p>
          <p className="text-xl font-bold">{emp.topCategories[0]?.category || "N/A"}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-sm text-slate-500">Apps Used</p>
          <p className="text-2xl font-bold">{emp.topApps.length}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Productivity Pie */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-lg font-semibold mb-4">Productivity Split</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={95} dataKey="value" strokeWidth={2}>
                {pieData.map((_, i) => <Cell key={i} fill={PROD_COLORS[i]} />)}
              </Pie>
              <Tooltip formatter={(v) => formatTime(Number(v))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Category Donut */}
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h2 className="text-lg font-semibold mb-4">Time by Category</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={95} dataKey="value" strokeWidth={2}>
                {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(v) => formatTime(Number(v))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hourly Activity */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
        <h2 className="text-lg font-semibold mb-4">Hourly Activity (minutes)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={hourlyData}>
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

      {/* Application Usage Table */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-lg font-semibold mb-4">Application Usage</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left">
                <th className="pb-3 font-medium text-slate-500">Application</th>
                <th className="pb-3 font-medium text-slate-500">Category</th>
                <th className="pb-3 font-medium text-slate-500 text-right">Time</th>
                <th className="pb-3 font-medium text-slate-500 text-right">% of Total</th>
                <th className="pb-3 font-medium text-slate-500">Type</th>
                <th className="pb-3 font-medium text-slate-500">Sample Activities</th>
              </tr>
            </thead>
            <tbody>
              {emp.topApps.map((app) => (
                <tr key={app.description} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-3 font-medium">{app.description}</td>
                  <td className="py-3">
                    <span
                      className="inline-block px-2 py-0.5 rounded text-xs font-medium text-white"
                      style={{ backgroundColor: CATEGORY_COLORS[app.category] }}
                    >
                      {app.category}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono">{formatTime(app.totalSeconds)}</td>
                  <td className="py-3 text-right">{formatPercent(app.percentage)}</td>
                  <td className="py-3">
                    <span className={`text-xs font-medium ${app.type === "Productive" ? "text-green-600" : app.type === "Neutral" ? "text-amber-600" : "text-slate-500"}`}>
                      {app.type}
                    </span>
                  </td>
                  <td className="py-3 text-xs text-slate-400 max-w-xs truncate">
                    {app.sampleTitles.slice(0, 3).join("; ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
