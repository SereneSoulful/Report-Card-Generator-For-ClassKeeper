"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApi } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Loader2,
  FileSpreadsheet,
} from "lucide-react";
import type { ReportWithStudents } from "@/types";
import { toast } from "sonner";

export default function ReportEditPage() {
  const params = useParams();
  const router = useRouter();
  const { request } = useApi();
  const [report, setReport] = useState<ReportWithStudents | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [className, setClassName] = useState("");
  const [examName, setExamName] = useState("");
  const [examDate, setExamDate] = useState("");
  const [students, setStudents] = useState<
    { name: string; student_id: string; scores: Record<string, number> }[]
  >([]);

  useEffect(() => {
    request<{ report: ReportWithStudents }>(`/api/reports/${params.id}`).then(
      (res) => {
        if (res.ok && res.data) {
          const r = res.data.report;
          setReport(r);
          setTitle(r.title);
          setClassName(r.class_name);
          setExamName(r.exam_name);
          setExamDate(r.exam_date);
          setStudents(r.students.map((s) => ({
            name: s.name,
            student_id: s.student_id,
            scores: { ...s.scores },
          })));
        }
        setLoading(false);
      }
    );
  }, [params.id]);

  function updateScore(idx: number, subject: string, value: string) {
    const num = value === "" ? 0 : Number(value);
    setStudents((prev) =>
      prev.map((s, i) =>
        i === idx
          ? { ...s, scores: { ...s.scores, [subject]: isNaN(num) ? 0 : num } }
          : s
      )
    );
  }

  async function handleSave() {
    setSaving(true);
    const res = await request(`/api/reports/${params.id}`, {
      method: "PUT",
      body: JSON.stringify({
        title,
        className,
        examName,
        examDate,
        students: students.map((s) => ({
          name: s.name,
          student_id: s.student_id,
          scores: s.scores,
        })),
      }),
    });
    if (res.ok) {
      toast.success("报告已更新");
      router.push(`/report/${params.id}`);
    } else {
      toast.error(res.error || "更新失败");
    }
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground">报告不存在</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-semibold">编辑报告</h1>
        </div>
        <Button onClick={handleSave} disabled={saving} className="gap-2">
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          保存修改
        </Button>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4 space-y-3">
          <div className="grid grid-cols-4 gap-4">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">标题</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">班级</Label>
              <Input
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">考试</Label>
              <Input
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                className="h-9 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">日期</Label>
              <Input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="h-9 text-sm"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-primary" />
            编辑成绩
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="text-left py-2.5 px-3 font-medium w-24">学号</th>
                  <th className="text-left py-2.5 px-3 font-medium w-28">姓名</th>
                  {report.subjects.map((s) => (
                    <th key={s} className="text-center py-2.5 px-3 font-medium w-24">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((s, idx) => (
                  <tr key={idx} className="border-t hover:bg-accent/30">
                    <td className="py-1.5 px-3 text-muted-foreground">
                      {s.student_id || "-"}
                    </td>
                    <td className="py-1.5 px-3 font-medium">{s.name}</td>
                    {report.subjects.map((subj) => (
                      <td key={subj} className="py-1 px-2">
                        <Input
                          type="number"
                          value={
                            s.scores[subj] !== undefined && s.scores[subj] !== 0
                              ? s.scores[subj]
                              : ""
                          }
                          onChange={(e) => updateScore(idx, subj, e.target.value)}
                          className="h-8 text-sm text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          min={0}
                          max={300}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
