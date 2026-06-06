"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useApi } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Plus,
  Trash2,
  Download,
  School,
  Users,
  Loader2,
  FileSpreadsheet,
} from "lucide-react";
import {
  getSubjectsByType,
  CATEGORY_LABELS,
  SCHOOL_TYPE_LABELS,
} from "@/lib/subjects";
import type { Roster, StudentEntry, SchoolType, SubjectConfig } from "@/types";

const STEPS = [
  { label: "基本信息", desc: "班级与考试" },
  { label: "选择学科", desc: "考试科目" },
  { label: "录入成绩", desc: "分数填写" },
  { label: "预览生成", desc: "确认导出" },
];

export default function ReportNewPage() {
  const router = useRouter();
  const { request, download } = useApi();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  // Step 1: Basic Info
  const [className, setClassName] = useState("");
  const [grade, setGrade] = useState("");
  const [schoolType, setSchoolType] = useState<SchoolType>("primary");
  const [examName, setExamName] = useState("");
  const [examDate, setExamDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [rosters, setRosters] = useState<Roster[]>([]);
  const [selectedRosterId, setSelectedRosterId] = useState<number | null>(null);
  const [classes, setClasses] = useState<Roster[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null);

  // Step 2: Subjects
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);

  // Step 3: Scores
  const [students, setStudents] = useState<
    { name: string; student_id: string; scores: Record<string, number> }[]
  >([{ name: "", student_id: "", scores: {} }]);

  // Step 4: Preview (no new state needed)

  const subjects = getSubjectsByType(schoolType);

  // Group subjects by category
  const groupedSubjects = subjects.reduce<Record<string, SubjectConfig[]>>(
    (acc, s) => {
      if (!acc[s.category]) acc[s.category] = [];
      acc[s.category].push(s);
      return acc;
    },
    {}
  );

  // Load rosters and classes on mount
  useEffect(() => {
    request<{ rosters: Roster[] }>("/api/rosters").then((res) => {
      if (res.ok && res.data) setRosters(res.data.rosters);
    });
    request<{ classes: Roster[] }>("/api/classes").then((res) => {
      if (res.ok && res.data) setClasses(res.data.classes);
    });
  }, []);

  // When roster selected, load students
  function handleRosterSelect(value: string | null) {
    const id = Number(value);
    setSelectedRosterId(id || null);
    setSelectedClassId(null);
    const roster = rosters.find((r) => r.id === id);
    if (roster) {
      setSchoolType(roster.school_type);
      setStudents(
        roster.students.map((s) => ({
          name: s.name,
          student_id: s.student_id,
          scores: {},
        }))
      );
    }
  }

  function handleClassSelect(value: string | null) {
    const id = Number(value);
    setSelectedClassId(id || null);
    setSelectedRosterId(null);
    const cls = classes.find((c) => c.id === id);
    if (cls) {
      setSchoolType(cls.school_type);
      setClassName(cls.name);
      setStudents(
        cls.students.map((s) => ({
          name: s.name,
          student_id: s.student_id,
          scores: {},
        }))
      );
    }
  }

  function addStudent() {
    setStudents([...students, { name: "", student_id: "", scores: {} }]);
  }

  function removeStudent(idx: number) {
    if (students.length <= 1) return;
    setStudents(students.filter((_, i) => i !== idx));
  }

  function updateStudent(idx: number, field: "name" | "student_id", value: string) {
    setStudents(
      students.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    );
  }

  function updateScore(idx: number, subject: string, value: string) {
    const num = value === "" ? 0 : Number(value);
    setStudents(
      students.map((s, i) =>
        i === idx
          ? { ...s, scores: { ...s.scores, [subject]: isNaN(num) ? 0 : num } }
          : s
      )
    );
  }

  function canProceed(): boolean {
    if (step === 0) {
      return (
        className.trim() !== "" &&
        grade.trim() !== "" &&
        examName.trim() !== ""
      );
    }
    if (step === 1) return selectedSubjects.length > 0;
    if (step === 2) {
      return students.some((s) => s.name.trim() !== "");
    }
    return true;
  }

  const title =
    `${examName || "考试"} - ${className || "未命名"}`;

  async function handleGenerate() {
    setLoading(true);
    const validStudents = students
      .filter((s) => s.name.trim())
      .map((s) => ({
        name: s.name.trim(),
        student_id: s.student_id.trim(),
        scores: s.scores,
      }));
    const res = await request<{ report: { id: number } }>("/api/reports", {
      method: "POST",
      body: JSON.stringify({
        title,
        className,
        grade,
        schoolType,
        examName,
        examDate,
        subjects: selectedSubjects,
        students: validStudents,
      }),
    });
    if (res.ok && res.data) {
      toast.success("成绩单已生成");
      const reportId = res.data.report.id;
      await download(`/api/reports/${reportId}/export`);
      router.push(`/report/${reportId}`);
    } else {
      toast.error(res.error || "生成失败");
    }
    setLoading(false);
  }

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 120 : -120, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -120 : 120, opacity: 0 }),
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold">新建成绩单</h1>
        <p className="text-muted-foreground text-sm mt-1">
          四步完成成绩单制作，导出为班级小管家兼容格式
        </p>
      </div>

      {/* Progress */}
      <div className="space-y-3">
        <Progress
          value={((step + 1) / STEPS.length) * 100}
          className="h-2"
        />
        <div className="flex justify-between">
          {STEPS.map((s, i) => (
            <div
              key={s.label}
              className={`flex items-center gap-2 text-sm ${
                i <= step
                  ? "text-primary font-medium"
                  : "text-muted-foreground"
              }`}
            >
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  i < step
                    ? "bg-primary text-primary-foreground"
                    : i === step
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {i < step ? <Check className="h-3 w-3" /> : i + 1}
              </div>
              <span className="hidden sm:inline">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait" custom={step}>
        <motion.div
          key={step}
          custom={step > (step || 0) ? 1 : -1}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          {step === 0 && (
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">基本信息</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>班级名称 *</Label>
                    <Input
                      placeholder="如：三年级1班"
                      value={className}
                      onChange={(e) => setClassName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>年级 *</Label>
                    <Input
                      placeholder="如：三年级"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>学段 *</Label>
                    <Select
                      value={schoolType}
                      onValueChange={(v) => setSchoolType(v as SchoolType)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="primary">小学</SelectItem>
                        <SelectItem value="middle">初中</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>考试名称 *</Label>
                    <Input
                      placeholder="如：期中考试"
                      value={examName}
                      onChange={(e) => setExamName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>考试日期</Label>
                  <Input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                  />
                </div>

                {/* Load from class */}
                {classes.length > 0 && (
                  <div className="space-y-2 pt-2 border-t">
                    <Label className="flex items-center gap-2">
                      <School className="h-4 w-4" />
                      从班级加载（可选）
                    </Label>
                    <Select
                      value={selectedClassId?.toString() || ""}
                      onValueChange={handleClassSelect}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="选择已有班级..." />
                      </SelectTrigger>
                      <SelectContent>
                        {classes.map((c) => (
                          <SelectItem key={c.id} value={c.id.toString()}>
                            {c.name} ({c.students.length}人 ·{" "}
                            {SCHOOL_TYPE_LABELS[c.school_type]})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Load from roster */}
                {rosters.length > 0 && (
                  <div className="space-y-2 pt-2 border-t">
                    <Label className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      从预设名单加载（可选）
                    </Label>
                    <Select
                      value={selectedRosterId?.toString() || ""}
                      onValueChange={handleRosterSelect}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="选择已有名单..." />
                      </SelectTrigger>
                      <SelectContent>
                        {rosters.map((r) => (
                          <SelectItem key={r.id} value={r.id.toString()}>
                            {r.name} ({r.students.length}人 ·{" "}
                            {SCHOOL_TYPE_LABELS[r.school_type]})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {step === 1 && (
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">选择学科</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(groupedSubjects).map(([cat, subs]) => (
                  <div key={cat} className="space-y-2">
                    <h4 className="text-sm font-medium text-muted-foreground">
                      {CATEGORY_LABELS[cat as keyof typeof CATEGORY_LABELS]}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {subs.map((s) => {
                        const checked = selectedSubjects.includes(s.value);
                        return (
                          <motion.div
                            key={s.value}
                            whileTap={{ scale: 0.95 }}
                          >
                            <Badge
                              variant={checked ? "default" : "outline"}
                              className={`cursor-pointer px-3 py-1.5 text-sm transition-all ${
                                checked
                                  ? ""
                                  : "hover:bg-accent hover:text-accent-foreground"
                              }`}
                              onClick={() => {
                                setSelectedSubjects((prev) =>
                                  prev.includes(s.value)
                                    ? prev.filter((v) => v !== s.value)
                                    : [...prev, s.value]
                                );
                              }}
                            >
                              {s.label}
                            </Badge>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                ))}
                {selectedSubjects.length > 0 && (
                  <div className="pt-2 border-t">
                    <p className="text-sm text-muted-foreground">
                      已选 {selectedSubjects.length} 科：
                      {selectedSubjects.join("、")}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {step === 2 && (
            <Card className="border-0 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">录入成绩</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={addStudent}
                  className="gap-1.5 h-8"
                >
                  <Plus className="h-3.5 w-3.5" />
                  添加学生
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto -mx-6 px-6">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 px-2 font-medium text-muted-foreground w-24">
                          学号
                        </th>
                        <th className="text-left py-2 px-2 font-medium text-muted-foreground w-28">
                          姓名
                        </th>
                        {selectedSubjects.map((subj) => (
                          <th
                            key={subj}
                            className="text-center py-2 px-2 font-medium text-muted-foreground w-20"
                          >
                            {subj}
                          </th>
                        ))}
                        <th className="w-10" />
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((s, idx) => (
                        <motion.tr
                          key={idx}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="border-b border-border/50 hover:bg-accent/30 transition-colors"
                        >
                          <td className="py-1.5 px-1">
                            <Input
                              placeholder="学号"
                              value={s.student_id}
                              onChange={(e) =>
                                updateStudent(idx, "student_id", e.target.value)
                              }
                              className="h-8 text-sm border-0 bg-transparent focus-visible:ring-1"
                            />
                          </td>
                          <td className="py-1.5 px-1">
                            <Input
                              placeholder="姓名"
                              value={s.name}
                              onChange={(e) =>
                                updateStudent(idx, "name", e.target.value)
                              }
                              className="h-8 text-sm border-0 bg-transparent focus-visible:ring-1"
                            />
                          </td>
                          {selectedSubjects.map((subj) => (
                            <td key={subj} className="py-1.5 px-1">
                              <Input
                                type="number"
                                placeholder="-"
                                value={
                                  s.scores[subj] !== undefined
                                    ? s.scores[subj]
                                    : ""
                                }
                                onChange={(e) =>
                                  updateScore(idx, subj, e.target.value)
                                }
                                className="h-8 text-sm text-center border-0 bg-transparent focus-visible:ring-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                min={0}
                                max={300}
                              />
                            </td>
                          ))}
                          <td>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => removeStudent(idx)}
                            >
                              <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                            </Button>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 3 && (
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">预览确认</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">班级</p>
                    <p className="font-medium">{className || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">学段</p>
                    <p className="font-medium">
                      {SCHOOL_TYPE_LABELS[schoolType]}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">考试</p>
                    <p className="font-medium">{examName || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">日期</p>
                    <p className="font-medium">{examDate || "-"}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-sm text-muted-foreground">科目：</span>
                  {selectedSubjects.map((s) => (
                    <Badge key={s} variant="secondary" className="text-xs">
                      {s}
                    </Badge>
                  ))}
                </div>
                <div className="text-sm text-muted-foreground">
                  共{" "}
                  {students.filter((s) => s.name.trim()).length}{" "}
                  名学生
                </div>

                {/* Preview table */}
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/50">
                        <th className="text-left py-2 px-3 font-medium">学号</th>
                        <th className="text-left py-2 px-3 font-medium">姓名</th>
                        {selectedSubjects.map((s) => (
                          <th
                            key={s}
                            className="text-center py-2 px-3 font-medium"
                          >
                            {s}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {students
                        .filter((s) => s.name.trim())
                        .map((s, idx) => (
                          <tr key={idx} className="border-t">
                            <td className="py-1.5 px-3">
                              {s.student_id || "-"}
                            </td>
                            <td className="py-1.5 px-3 font-medium">
                              {s.name}
                            </td>
                            {selectedSubjects.map((subj) => (
                              <td
                                key={subj}
                                className="text-center py-1.5 px-3"
                              >
                                {s.scores[subj] !== undefined &&
                                s.scores[subj] !== 0
                                  ? s.scores[subj]
                                  : "-"}
                              </td>
                            ))}
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <Button
          variant="outline"
          onClick={() => setStep(Math.max(0, step - 1))}
          disabled={step === 0}
          className="gap-2"
        >
          <ChevronLeft className="h-4 w-4" />
          上一步
        </Button>

        {step < STEPS.length - 1 ? (
          <Button
            onClick={() => setStep(step + 1)}
            disabled={!canProceed()}
            className="gap-2"
          >
            下一步
            <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="gap-2"
            size="lg"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-5 w-5" />
            )}
            {loading ? "生成中..." : "生成并下载 Excel"}
          </Button>
        )}
      </div>
    </div>
  );
}
