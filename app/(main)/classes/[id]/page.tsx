"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useApi } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, School, Trophy, TrendingUp, Target, ChevronRight } from "lucide-react";
import { SCHOOL_TYPE_LABELS } from "@/lib/subjects";
import type { StudentStats } from "@/lib/classes";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } };

interface ClassDetail {
  class: { id: number; name: string; grade: string; school_type: string; students: { name: string; student_id: string }[]; created_at: string };
  stats: StudentStats[];
}

export default function ClassDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { request } = useApi();
  const [data, setData] = useState<ClassDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<StudentStats | null>(null);

  useEffect(() => {
    request<ClassDetail>(`/api/classes/${params.id}`).then((res) => {
      if (res.ok && res.data) setData(res.data);
      setLoading(false);
    });
  }, [params.id]);

  if (loading) {
    return <div className="max-w-5xl mx-auto space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-32 w-full rounded-xl" /><Skeleton className="h-64 w-full rounded-xl" /></div>;
  }
  if (!data) {
    return <div className="text-center py-16"><p className="text-muted-foreground">班级不存在</p></div>;
  }

  const { class: cls, stats } = data;
  const maxAvg = Math.max(...stats.map((s) => s.avgTotal), 1);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="max-w-5xl mx-auto space-y-6">
      <motion.div variants={item} className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.push("/classes")}><ArrowLeft className="h-5 w-5" /></Button>
        <div>
          <h1 className="text-2xl font-semibold">{cls.name}</h1>
          <p className="text-sm text-muted-foreground">{cls.grade} · {SCHOOL_TYPE_LABELS[cls.school_type]} · {cls.students.length} 名学生</p>
        </div>
      </motion.div>

      {/* Student Performance Overview */}
      <motion.div variants={item}>
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Trophy className="h-4 w-4 text-primary" />学生成绩分析</CardTitle></CardHeader>
          <CardContent>
            {stats.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4 text-center">暂无考试数据</p>
            ) : (
              <div className="space-y-2">
                {stats.map((s, idx) => (
                  <motion.div
                    key={s.name + s.student_id}
                    variants={item}
                    whileHover={{ scale: 1.005 }}
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-accent cursor-pointer transition-colors"
                    onClick={() => setSelectedStudent(s)}
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-semibold shrink-0">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm">{s.name}</p>
                        {s.student_id && <span className="text-xs text-muted-foreground">({s.student_id})</span>}
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                        <span>参加 {s.totalExams} 次考试</span>
                        <span>均分 {s.avgTotal.toFixed(1)}</span>
                        <span>最佳排名 #{s.bestRank}</span>
                      </div>
                      {/* Progress bar */}
                      <div className="mt-1.5 h-1.5 rounded-full bg-muted overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(s.avgTotal / maxAvg) * 100}%` }}
                          transition={{ duration: 0.8 }}
                          className="h-full rounded-full bg-primary"
                        />
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Student Detail Dialog */}
      <Dialog open={!!selectedStudent} onOpenChange={(open) => { if (!open) setSelectedStudent(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedStudent?.name} 的成绩分析</DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-3 gap-3">
                <div className="text-center p-3 rounded-xl bg-primary/5">
                  <p className="text-2xl font-bold">{selectedStudent.totalExams}</p>
                  <p className="text-xs text-muted-foreground">参加考试</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-green-50">
                  <p className="text-2xl font-bold text-green-600">{selectedStudent.avgTotal.toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground">平均分</p>
                </div>
                <div className="text-center p-3 rounded-xl bg-yellow-50">
                  <p className="text-2xl font-bold text-yellow-600">#{selectedStudent.bestRank === Infinity ? "-" : selectedStudent.bestRank}</p>
                  <p className="text-xs text-muted-foreground">最佳排名</p>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">历次考试</p>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {selectedStudent.reportSummaries.map((r) => (
                    <div key={r.reportId} className="flex items-center justify-between p-2 rounded-lg bg-muted/50 text-sm">
                      <div>
                        <p className="font-medium">{r.examName}</p>
                        <p className="text-xs text-muted-foreground">{r.examDate}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{r.total} 分</p>
                        <Badge variant="secondary" className="text-xs">第 {r.rank} 名</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
