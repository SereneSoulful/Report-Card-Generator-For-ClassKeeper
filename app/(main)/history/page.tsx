"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useApi } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Search, ArrowRight, Plus } from "lucide-react";
import type { ReportListItem, SchoolType } from "@/types";
import { SCHOOL_TYPE_LABELS } from "@/lib/subjects";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0 },
};

export default function HistoryPage() {
  const { request } = useApi();
  const [reports, setReports] = useState<ReportListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [schoolType, setSchoolType] = useState<SchoolType | "all">("all");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const PAGE_SIZE = 12;

  async function loadReports() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (schoolType !== "all") params.set("schoolType", schoolType);
    params.set("limit", String(PAGE_SIZE));
    params.set("offset", String(page * PAGE_SIZE));
    const res = await request<{
      reports: ReportListItem[];
      total: number;
    }>(`/api/reports?${params}`);
    if (res.ok && res.data) {
      setReports(res.data.reports);
      setTotal(res.data.total);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadReports();
  }, [page, schoolType]);

  function handleSearch() {
    setPage(0);
    loadReports();
  }

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      <motion.div
        variants={item}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-semibold">历史记录</h1>
          <p className="text-muted-foreground text-sm mt-1">
            查看和管理所有已生成的成绩单
          </p>
        </div>
        <Link href="/report/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            新建报告
          </Button>
        </Link>
      </motion.div>

      <motion.div variants={item} className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="搜索班级、考试名称..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="pl-9"
          />
        </div>
        <Select
          value={schoolType}
          onValueChange={(v) => {
            setSchoolType(v as SchoolType | "all");
            setPage(0);
          }}
        >
          <SelectTrigger className="w-32">
            <SelectValue placeholder="学段" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="primary">小学</SelectItem>
            <SelectItem value="middle">初中</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <motion.div variants={item} className="text-center py-16">
          <FileText className="h-14 w-14 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-lg">暂无记录</p>
          <p className="text-muted-foreground/60 text-sm mt-1">
            创建第一份成绩单以开始记录
          </p>
        </motion.div>
      ) : (
        <>
          <motion.div variants={item} className="space-y-2">
            {reports.map((r) => (
              <motion.div
                key={r.id}
                variants={item}
                whileHover={{ scale: 1.005 }}
              >
                <Link href={`/report/${r.id}`}>
                  <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-200">
                    <CardContent className="flex items-center justify-between p-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium truncate">{r.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {r.class_name} · {r.grade} · {r.exam_name} ·{" "}
                            {r.subjects?.length || 0} 科
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <Badge variant="secondary" className="text-xs">
                          {SCHOOL_TYPE_LABELS[r.school_type]}
                        </Badge>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {new Date(r.created_at).toLocaleDateString("zh-CN")}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {r.student_count}人
                        </span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>

          {totalPages > 1 && (
            <motion.div
              variants={item}
              className="flex items-center justify-center gap-2"
            >
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
              >
                上一页
              </Button>
              <span className="text-sm text-muted-foreground">
                {page + 1} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
              >
                下一页
              </Button>
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  );
}
