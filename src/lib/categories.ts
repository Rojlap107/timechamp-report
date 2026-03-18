import { AppCategory } from "./types";

const APP_CATEGORY_MAP: Record<string, AppCategory> = {
  "Bitrix24.exe": "CRM",
  "ms-teams.exe": "Communication",
  "Zadarma.exe": "Phone",
  "msedge.exe": "Browser",
  "explorer.exe": "System",
  "ShellExperienceHost.exe": "System",
  "ShellHost.exe": "System",
  "cleanmgr.exe": "System",
  "TimeChamp.exe": "Time Tracking",
  "chrome.exe": "Browser",
  "firefox.exe": "Browser",
  "OUTLOOK.EXE": "Email",
  "WINWORD.EXE": "Documents",
  "EXCEL.EXE": "Documents",
  "POWERPNT.EXE": "Documents",
  "Code.exe": "Documents",
  "slack.exe": "Communication",
  "zoom.exe": "Communication",
  "Zoom.exe": "Communication",
};

const DOMAIN_CATEGORY_RULES: Array<{ pattern: RegExp; category: AppCategory }> = [
  { pattern: /sharepoint\.com$/i, category: "Documents" },
  { pattern: /outlook\.office\.com$/i, category: "Email" },
  { pattern: /office\.com$/i, category: "Documents" },
  { pattern: /247hrm\.com$/i, category: "System" },
  { pattern: /bing\.com$/i, category: "Research" },
  { pattern: /google\.com$/i, category: "Research" },
  { pattern: /calendly\.com$/i, category: "Communication" },
  { pattern: /mailmeteor\.com$/i, category: "Email" },
  { pattern: /slack\.com$/i, category: "Communication" },
  { pattern: /zoom\.us$/i, category: "Communication" },
  { pattern: /github\.com$/i, category: "Documents" },
  { pattern: /jira\.com$/i, category: "Documents" },
  { pattern: /salesforce\.com$/i, category: "CRM" },
  { pattern: /hubspot\.com$/i, category: "CRM" },
  { pattern: /bitrix24\.com$/i, category: "CRM" },
];

export function categorizeApp(description: string, title: string): AppCategory {
  if (APP_CATEGORY_MAP[description]) return APP_CATEGORY_MAP[description];

  for (const rule of DOMAIN_CATEGORY_RULES) {
    if (rule.pattern.test(description)) return rule.category;
  }

  const titleLower = title.toLowerCase();
  if (titleLower.includes("microsoft teams") || titleLower.includes("teams")) return "Communication";
  if (titleLower.includes("chat")) return "Communication";
  if (titleLower.includes("mail") || titleLower.includes("outlook")) return "Email";
  if (titleLower.includes("excel") || titleLower.includes("word") || titleLower.includes("powerpoint")) return "Documents";

  return "Other";
}

export const CATEGORY_COLORS: Record<AppCategory, string> = {
  CRM: "#3B82F6",
  Communication: "#8B5CF6",
  Email: "#EC4899",
  Phone: "#14B8A6",
  Browser: "#F97316",
  Documents: "#06B6D4",
  System: "#6B7280",
  "Time Tracking": "#A3E635",
  Research: "#FBBF24",
  Other: "#94A3B8",
};
