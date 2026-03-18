"use client";

import { useState } from "react";
import { useData } from "@/lib/dataStore";
import { formatTime, formatPercent } from "@/lib/formatters";
import { CATEGORY_COLORS } from "@/lib/categories";
import { AppCategory } from "@/lib/types";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Treemap, Cell,
} from "recharts";

const ALL_CATEGORIES: AppCategory[] = [
  "CRM", "Communication", "Email", "Phone", "Browser",
  "Documents", "System", "Time Tracking", "Research", "Other",
];

export default function ApplicationsPage() {
  const { state } = useData();
  const team = state.teamSummary;
  const [selectedCategory, setSelectedCategory] = useState<AppCategory | "All">("All");
  const [expandedApp, setExpandedApp] = useState<string | null>(null);

  if (!team) return <div className="text-slate-400">No data loaded.</div>;

  const filteredApps = selectedCategory === "All"
    ? team.topAppsAcrossTeam
    : team.topAppsAcrossTeam.filter((a) => a.category === selectedCategory);

  const barData = filteredApps.slice(0, 15).map((app) => ({
    name: app.description.replace(".exe", "").substring(0, 25),
    fullName: app.description,
    time: Math.round(app.totalSeconds / 60),
    category: app.category,
  }));

  const treemapData = filteredApps.slice(0, 20).map((app) => ({
    name: app.description.replace(".exe", ""),
    size: app.totalSeconds,
    color: CATEGORY_COLORS[app.category],
  }));

  const presentCategories = ALL_CATEGORIES.filter((cat) =>
    team.topAppsAcrossTeam.some((a) => a.category === cat)
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">Application Usage</h1>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setSelectedCategory("All")}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            selectedCategory === "All" ? "bg-primary text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-primary"
          }`}
        >
          All
        </button>
        {presentCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              selectedCategory === cat ? "text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-primary"
            }`}
            style={selectedCategory === cat ? { backgroundColor: CATEGORY_COLORS[cat] } : {}}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Bar Chart */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
        <h2 className="text-lg font-semibold mb-4">Top Applications by Time (minutes)</h2>
        <ResponsiveContainer width="100%" height={Math.max(300, barData.length * 35)}>
          <BarChart data={barData} layout="vertical" margin={{ left: 30 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" />
            <YAxis type="category" dataKey="name" width={160} tick={{ fontSize: 12 }} />
            <Tooltip
              formatter={(v) => `${v} min`}
              labelFormatter={(label) => {
                const item = barData.find((d) => d.name === label);
                return item ? `${item.fullName} (${item.category})` : label;
              }}
            />
            <Bar dataKey="time" radius={[0, 4, 4, 0]}>
              {barData.map((entry, i) => (
                <Cell key={i} fill={CATEGORY_COLORS[entry.category as AppCategory] || "#3b82f6"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Treemap */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 mb-6">
        <h2 className="text-lg font-semibold mb-4">Application Usage Treemap</h2>
        <ResponsiveContainer width="100%" height={350}>
          <Treemap
            data={treemapData}
            dataKey="size"
            aspectRatio={4 / 3}
            stroke="#fff"
            content={(props: Record<string, unknown>) => {
              const { x, y, width, height, name, color } = props as { x: number; y: number; width: number; height: number; name: string; color: string };
              return (
                <g>
                  <rect x={x} y={y} width={width} height={height} fill={color || "#3b82f6"} rx={4} opacity={0.85} />
                  {width > 60 && height > 25 && (
                    <text x={x + 6} y={y + 18} fill="white" fontSize={11} fontWeight="bold">
                      {name}
                    </text>
                  )}
                </g>
              );
            }}
          />
        </ResponsiveContainer>
      </div>

      {/* Application Detail Table */}
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-lg font-semibold mb-4">All Applications</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left">
                <th className="pb-3 font-medium text-slate-500">Application</th>
                <th className="pb-3 font-medium text-slate-500">Category</th>
                <th className="pb-3 font-medium text-slate-500 text-right">Time</th>
                <th className="pb-3 font-medium text-slate-500 text-right">%</th>
                <th className="pb-3 font-medium text-slate-500">Type</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.map((app) => (
                <tr
                  key={app.description}
                  className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                  onClick={() => setExpandedApp(expandedApp === app.description ? null : app.description)}
                >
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
                    <span className={`text-xs font-medium ${app.type === "Productive" ? "text-green-600" : "text-amber-600"}`}>
                      {app.type}
                    </span>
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
