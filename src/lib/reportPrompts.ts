import { EmployeeSummary, TeamSummary, AppUsage, CategoryUsage, HourlyActivity } from "./types";
import { formatTime, formatPercent } from "./formatters";

function formatAppUsageBlock(apps: AppUsage[]): string {
  return apps
    .slice(0, 15)
    .map(
      (app) =>
        `- ${app.description} [${app.category}]: ${formatTime(app.totalSeconds)} (${formatPercent(app.percentage)}) - ${app.type}\n   Sample activities: ${app.sampleTitles.slice(0, 3).join("; ")}`
    )
    .join("\n");
}

function formatCategoryBlock(cats: CategoryUsage[]): string {
  return cats
    .map((cat) => `- ${cat.category}: ${formatTime(cat.totalSeconds)} (${formatPercent(cat.percentage)})`)
    .join("\n");
}

function formatHourlyBlock(hourly: HourlyActivity[]): string {
  return hourly
    .filter((h) => h.totalSeconds > 0)
    .map(
      (h) =>
        `- ${h.hour}:00: ${formatTime(h.totalSeconds)} (Productive: ${formatTime(h.productiveSeconds)}, Neutral: ${formatTime(h.neutralSeconds)})`
    )
    .join("\n");
}

export function buildIndividualReportPrompt(employee: EmployeeSummary): string {
  return `You are a productivity analyst. Generate a detailed productivity report for the following employee based on their TimeChamp tracking data.

## Employee Information
- Name: ${employee.employeeName}
- Employee ID: ${employee.employeeNumber}
- Date(s) Analyzed: ${employee.dates.join(", ")}
- Total Tracked Time: ${formatTime(employee.totalSeconds)}
- Productive Time: ${formatTime(employee.productiveSeconds)} (${formatPercent(employee.productivityPercent)})
- Neutral Time: ${formatTime(employee.neutralSeconds)}

## Application Usage (sorted by time)
${formatAppUsageBlock(employee.topApps)}

## Category Breakdown
${formatCategoryBlock(employee.topCategories)}

## Hourly Activity
${formatHourlyBlock(employee.hourlyActivity)}

## Report Format Required
Generate the report with EXACTLY these sections in markdown:

### 1. Time Spent by Task
Create a markdown table with columns: Task Name | Total Hours | % of Total
Group by application category (CRM, Communication, Phone, Email, etc.)

### 2. Top Three Tasks
For the top 3 tasks by time spent, provide:
- Task name and application
- Total time and share percentage
- Detailed description of what the employee was doing (infer from sample activities/titles)
- Actions taken
- Example dates

### 3. Issues / Blockers
Based on the data patterns, identify any potential issues:
- Excessive time on non-productive apps
- Unusually short sessions indicating distraction
- Any neutral-time concerns

### 4. Repetitive Tasks
Identify tasks that appear to be repetitive or routine based on the activity patterns.

### 5. Productivity Insights
Provide 3-5 actionable insights about the employee's productivity patterns:
- Peak productive hours
- Category distribution analysis
- Application switching patterns

### 6. Optimization Recommendations
Provide 3-5 specific, actionable recommendations to improve productivity.

Keep the tone professional and constructive. Use specific numbers from the data.`;
}

export function buildTeamReportPrompt(team: TeamSummary): string {
  const employeeSummaries = team.employees
    .map(
      (emp) =>
        `### ${emp.employeeName} (${emp.employeeNumber})
- Total: ${formatTime(emp.totalSeconds)}, Productive: ${formatPercent(emp.productivityPercent)}
- Top categories: ${emp.topCategories.slice(0, 3).map((c) => `${c.category} (${formatPercent(c.percentage)})`).join(", ")}
- Top apps: ${emp.topApps.slice(0, 3).map((a) => `${a.description} (${formatTime(a.totalSeconds)})`).join(", ")}
- Dates: ${emp.dates.join(", ")}`
    )
    .join("\n\n");

  return `You are a productivity analyst. Generate a team productivity report based on the following TimeChamp tracking data.

## Team Overview
- Total Employees: ${team.totalEmployees}
- Date Range: ${team.dateRange.start} to ${team.dateRange.end}
- Total Tracked Time: ${formatTime(team.totalSeconds)}
- Productive Time: ${formatTime(team.totalProductiveSeconds)} (${formatPercent(team.totalSeconds > 0 ? (team.totalProductiveSeconds / team.totalSeconds) * 100 : 0)})
- Neutral Time: ${formatTime(team.totalNeutralSeconds)}

## Team Application Usage
${formatAppUsageBlock(team.topAppsAcrossTeam)}

## Team Category Breakdown
${formatCategoryBlock(team.topCategoriesAcrossTeam)}

## Individual Employee Summaries
${employeeSummaries}

## Report Format Required
Generate the report with these sections in markdown:

### 1. Team Overview
Summary statistics and overall productivity assessment.

### 2. Time Spent by Category
Markdown table: Category | Total Hours | % of Total | Top Apps

### 3. Top Three Focus Areas
What the team is spending the most time on, with descriptions.

### 4. Employee Comparison
Compare employees on:
- Total tracked time
- Productivity rates
- Primary focus areas
Highlight top performers and those who may need support.

### 5. Issues / Blockers
Team-wide patterns that may indicate problems.

### 6. Repetitive Tasks
Tasks that appear routine across the team - candidates for automation.

### 7. Productivity Insights
3-5 team-level productivity observations.

### 8. Optimization Recommendations
3-5 specific recommendations to improve team productivity.

Keep the tone professional. Use specific numbers.`;
}

export function buildAllEmployeesReportPrompt(
  team: TeamSummary,
  employees: EmployeeSummary[]
): string {
  const sections = employees
    .map(
      (emp) =>
        `### ${emp.employeeName} (${emp.employeeNumber})
- Dates: ${emp.dates.join(", ")}
- Total: ${formatTime(emp.totalSeconds)}, Productive: ${formatPercent(emp.productivityPercent)}
- Categories: ${emp.topCategories.map((c) => `${c.category}: ${formatTime(c.totalSeconds)} (${formatPercent(c.percentage)})`).join(", ")}
- Apps: ${emp.topApps.slice(0, 8).map((a) => `${a.description}: ${formatTime(a.totalSeconds)} (${formatPercent(a.percentage)}) [${a.sampleTitles.slice(0, 2).join("; ")}]`).join("\n  ")}
- Hourly peak: ${emp.hourlyActivity.reduce((max, h) => (h.totalSeconds > max.totalSeconds ? h : max), emp.hourlyActivity[0]).hour}:00`
    )
    .join("\n\n");

  return `You are a productivity analyst. Generate a comprehensive report covering ALL employees individually, based on their TimeChamp tracking data.

## Team Context
- Total Employees: ${team.totalEmployees}
- Date Range: ${team.dateRange.start} to ${team.dateRange.end}
- Total Team Time: ${formatTime(team.totalSeconds)}

## Employee Data
${sections}

## Report Format Required
For EACH employee, generate a section with:

### [Employee Name]
1. **Summary**: Total time, productivity rate, dates analyzed
2. **Time by Task**: Table with Task Name | Hours | %
3. **Top Activities**: What they focused on most, inferred from titles
4. **Issues**: Any concerns (low productivity, excessive neutral time, fragmented sessions)
5. **Recommendations**: 2-3 specific suggestions

After all individual sections, add:

### Team Comparison Summary
A comparison table and key takeaways across all employees.

Keep each employee section concise but data-driven.`;
}
