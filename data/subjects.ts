import type { SubjectConfig } from "@/types";

export const PRIMARY_SUBJECTS: SubjectConfig[] = [
  { value: "语文", label: "语文", category: "main" },
  { value: "数学", label: "数学", category: "main" },
  { value: "英语", label: "英语", category: "main" },
  { value: "科学", label: "科学", category: "science" },
  { value: "道德与法治", label: "道德与法治", category: "humanities" },
  { value: "音乐", label: "音乐", category: "arts" },
  { value: "美术", label: "美术", category: "arts" },
  { value: "体育与健康", label: "体育与健康", category: "other" },
  { value: "信息技术", label: "信息技术", category: "other" },
  { value: "劳动", label: "劳动", category: "other" },
  { value: "综合实践活动", label: "综合实践活动", category: "other" },
  { value: "书法", label: "书法", category: "arts" },
];

export const MIDDLE_SUBJECTS: SubjectConfig[] = [
  { value: "语文", label: "语文", category: "main" },
  { value: "数学", label: "数学", category: "main" },
  { value: "英语", label: "英语", category: "main" },
  { value: "物理", label: "物理", category: "science" },
  { value: "化学", label: "化学", category: "science" },
  { value: "生物", label: "生物", category: "science" },
  { value: "历史", label: "历史", category: "humanities" },
  { value: "地理", label: "地理", category: "humanities" },
  { value: "道德与法治", label: "道德与法治", category: "humanities" },
  { value: "音乐", label: "音乐", category: "arts" },
  { value: "美术", label: "美术", category: "arts" },
  { value: "体育与健康", label: "体育与健康", category: "other" },
  { value: "信息技术", label: "信息技术", category: "other" },
  { value: "劳动", label: "劳动", category: "other" },
  { value: "综合实践活动", label: "综合实践活动", category: "other" },
];

export function getSubjectsByType(type: "primary" | "middle"): SubjectConfig[] {
  return type === "primary" ? PRIMARY_SUBJECTS : MIDDLE_SUBJECTS;
}

export const CATEGORY_LABELS: Record<SubjectConfig["category"], string> = {
  main: "主科",
  science: "理科",
  humanities: "文科",
  arts: "艺术",
  other: "其他",
};

export const SCHOOL_TYPE_LABELS: Record<string, string> = {
  primary: "小学",
  middle: "初中",
};
