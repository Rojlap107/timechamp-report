"use client";

import Link from "next/link";
import { useData } from "@/lib/dataStore";
import { formatTime, formatPercent } from "@/lib/formatters";

export default function EmployeeListPage() {
  const { state } = useData();
  const team = state.teamSummary;

  if (!team) return <div className="text-slate-400">No data loaded.</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">Employees</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {team.employees.map((emp) => {
          const prodPercent = emp.productivityPercent;
          const prodColor = prodPercent >= 80 ? "text-green-600" : prodPercent >= 50 ? "text-amber-600" : "text-red-600";
          const topCat = emp.topCategories[0];

          return (
            <Link
              key={emp.employeeNumber}
              href={`/dashboard/employee/${emp.employeeNumber}`}
              className="bg-white rounded-xl border border-slate-200 p-5 hover:border-primary hover:shadow-sm transition-all"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-primary-light rounded-full flex items-center justify-center">
                  <span className="text-primary font-bold text-sm">
                    {emp.employeeName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-foreground">{emp.employeeName}</p>
                  <p className="text-xs text-slate-400">{emp.employeeNumber}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-slate-400">Total Time</p>
                  <p className="font-semibold">{formatTime(emp.totalSeconds)}</p>
                </div>
                <div>
                  <p className="text-slate-400">Productivity</p>
                  <p className={`font-semibold ${prodColor}`}>{formatPercent(prodPercent)}</p>
                </div>
                <div>
                  <p className="text-slate-400">Top Category</p>
                  <p className="font-medium">{topCat?.category || "N/A"}</p>
                </div>
                <div>
                  <p className="text-slate-400">Days Tracked</p>
                  <p className="font-semibold">{emp.dates.length}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
