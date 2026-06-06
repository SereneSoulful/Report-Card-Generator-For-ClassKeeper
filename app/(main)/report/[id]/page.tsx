"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApi } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Download,
  Pencil,
  Trash2,
  FileSpreadsheet,
  Loader2,
  Trophy,
  Medal,
} from "lucide-react";
import type { ReportWithStudents } from "@/types";
import { SCHOOL_TYPE_LABELS } from "@/lib/subjects";
import { computeRankings, type RankingMode } from "@/lib/ranking";
import { toast } from "sonner";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 },
};

function rankBadge(rank: number): { text: string; color: string; icon: React.ReactNode | null } {
  if (rank === 1)
    return { text: "第 1 名", color: "bg-yellow-100 text-yellow-700 border-yellow-300", icon: <Trophy className="h-3.5 w-3.5" /> };
  if (rank === 2)
    return { text: "第 2 名", color: "bg-slate-100 text-slate-600 border-slate-300", icon: <Medal className="h-3.5 w-3.5" /> };
  if (rank === 3)
    return { text: "第 3 名", color: "bg-orange-50 text-orange-600 border-orange-300", icon: <Medal className="h-3.5 w-3.5" /> };
  return { text: `第 ${rank} 名`, color: "bg-muted text-muted-foreground", icon: null };
}

export default function ReportViewPage() {
  const params = useParams();
  const router = useRouter();
  const { request, download } = useApi();
  const [report, setReport] = useState<ReportWithStudents | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [rankingMode, setRankingMode] = useState<RankingMode>("dense");

  useEffect(() => {
    request<{ report: ReportWithStudents }>(`/api/reports/${params.id}`).then(
      (res) => {
        if (res.ok && res.data) setReport(res.data.report);
        setLoading(false);
      }
    );
  }, [params.id]);

  const rankingData = useMemo(() => {
    if (!report) return { totals: [] as number[], rankings: [] as number[], subjectRankings: {} as Record<string, number[]> };
    const totals = report.students.map((s) =>
      report.subjects.reduce((sum, subj) => sum + (s.scores[subj] || 0), 0)
    );
    const rankings = computeRankings(totals, rankingMode);
    const subjectRankings: Record<string, number[]> = {};
    for (const subj of report.subjects) {
      const scores = report.students.map((s) => s.scores[subj] || 0);
      subjectRankings[subj] = computeRankings(scores, rankingMode);
    }
    return { totals, rankings, subjectRankings };
  }, [report, rankingMode]);

  async function handleDownload() {
    setDownloading(true);
    const res = await download(`/api/reports/${params.id}/export`);
    if (!res.ok) {
      toast.error(res.error || "下载失败");
    }
    setDownloading(false);
  }

  async function handleDelete() {
    const res = await request(`/api/reports/${params.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success("报告已删除");
      router.push("/history");
    } else {
      toast.error(res.error || "删除失败");
    }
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
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => router.push("/history")}
        >
          返回历史记录
        </Button>
      </div>
    );
  }

  const { totals, rankings, subjectRankings } = rankingData;

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="max-w-5xl mx-auto space-y-6"
    >
      <motion.div
        variants={item}
        className="flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="h-9 w-9"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-semibold">{report.title}</h1>
            <p className="text-sm text-muted-foreground">
              {report.class_name} · {report.exam_name}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={handleDownload}
            disabled={downloading}
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            下载 Excel
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => router.push(`/report/${report.id}/edit`)}
          >
            <Pencil className="h-4 w-4" />
            编辑
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-destructive hover:text-destructive"
            onClick={handleDelete}
          >
            <Trash2 className="h-4 w-4" />
            删除
          </Button>
        </div>
      </motion.div>

      <motion.div variants={item}>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">学段</p>
                <p className="font-medium">
                  {SCHOOL_TYPE_LABELS[report.school_type]}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">班级</p>
                <p className="font-medium">{report.class_name}</p>
              </div>
              <div>
                <p className="text-muted-foreground">考试</p>
                <p className="font-medium">{report.exam_name}</p>
              </div>
              <div>
                <p className="text-muted-foreground">日期</p>
                <p className="font-medium">{report.exam_date}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {report.subjects.map((s) => (
                <Badge key={s} variant="secondary" className="text-xs">
                  {s}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center justify-between">
              <span className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-primary" />
                成绩数据 ({report.students.length} 人)
              </span>
              <div className="flex items-center gap-1 bg-muted rounded-lg p-0.5">
                <button
                  onClick={() => setRankingMode("dense")}
                  className={`px-2.5 py-1 text-xs rounded-md transition-all ${
                    rankingMode === "dense"
                      ? "bg-background shadow-sm font-medium"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  并列排名
                </button>
                <button
                  onClick={() => setRankingMode("competition")}
                  className={`px-2.5 py-1 text-xs rounded-md transition-all ${
                    rankingMode === "competition"
                      ? "bg-background shadow-sm font-medium"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  竞赛排名
                </button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="text-left py-2.5 px-3 font-medium w-16">排名</th>
                    <th className="text-left py-2.5 px-3 font-medium">学号</th>
                    <th className="text-left py-2.5 px-3 font-medium">姓名</th>
                    {report.subjects.map((s) => (
                      <th
                        key={s}
                        className="text-center py-2.5 px-3 font-medium"
                      >
                        {s}
                      </th>
                    ))}
                    <th className="text-center py-2.5 px-3 font-medium bg-primary/5">总分</th>
                  </tr>
                </thead>
                <tbody>
                  {report.students.map((s, idx) => {
                    const rk = rankings[idx];
                    const badge = rankBadge(rk);
                    return (
                      <tr key={s.id} className="border-t hover:bg-accent/30 transition-colors">
                        <td className="py-2 px-3">
                          <Badge
                            variant="outline"
                            className={`text-xs font-medium ${badge.color} flex items-center gap-1 w-fit`}
                          >
                            {badge.icon}
                            {badge.text}
                          </Badge>
                        </td>
                        <td className="py-2 px-3 text-muted-foreground">
                          {s.student_id || "-"}
                        </td>
                        <td className="py-2 px-3 font-medium">{s.name}</td>
                        {report.subjects.map((subj) => {
                          const subjRank = subjectRankings[subj][idx];
                          return (
                            <td key={subj} className="text-center py-2 px-3">
                              <div>
                                <span>
                                  {s.scores[subj] !== undefined && s.scores[subj] !== 0
                                    ? s.scores[subj]
                                    : "-"}
                                </span>
                                {subjRank && (
                                  <span className="text-[10px] text-muted-foreground ml-1">
                                    #{subjRank}
                                  </span>
                                )}
                              </div>
                            </td>
                          );
                        })}
                        <td className="text-center py-2 px-3 font-semibold bg-primary/5">
                          {totals[idx]}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
