"use client";

import { useEffect, useState } from "react";
import { motion, type Variants } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { getDashboardStats } from "@/lib/reports";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  FileText,
  Users,
  CalendarDays,
  Clock,
  Plus,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import type { ReportListItem } from "@/types";
import { SCHOOL_TYPE_LABELS } from "@/lib/subjects";

interface Stats {
  totalReports: number;
  totalStudents: number;
  thisMonthReports: number;
  latestReport: ReportListItem | null;
}

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (value === 0) {
      setDisplay(0);
      return;
    }
    const duration = 800;
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplay(value);
        clearInterval(timer);
      } else {
        setDisplay(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  return <span>{display}</span>;
}

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentReports, setRecentReports] = useState<ReportListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/reports?limit=5");
        if (res.ok) {
          const data = await res.json();
          setStats(data.stats);
          setRecentReports(data.reports || []);
        }
      } catch {
        // use fallback
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const statCards = [
    {
      title: "总报告数",
      value: stats?.totalReports ?? 0,
      icon: FileText,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "学生总数",
      value: stats?.totalStudents ?? 0,
      icon: Users,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "本月报告",
      value: stats?.thisMonthReports ?? 0,
      icon: CalendarDays,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
    {
      title: "最近更新",
      value: stats?.latestReport
        ? new Date(stats.latestReport.updated_at).toLocaleDateString("zh-CN")
        : "-",
      isText: !!stats?.latestReport,
      icon: Clock,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
  ];

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      <motion.div variants={item} className="space-y-1">
        <h1 className="text-2xl font-semibold">
          欢迎回来，{user?.display_name}
        </h1>
        <p className="text-muted-foreground">
          这里是你近期的成绩单管理概览
        </p>
      </motion.div>

      <motion.div
        variants={item}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.title}
            variants={item}
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow duration-200">
              <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">
                  {typeof stat.value === "number" ? (
                    <AnimatedNumber value={stat.value} />
                  ) : (
                    stat.value
                  )}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={item}>
        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              最近报告
            </CardTitle>
            <Link href="/report/new">
              <Button size="sm" className="gap-1.5">
                <Plus className="h-4 w-4" />
                新建报告
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : recentReports.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                <p className="text-muted-foreground">还没有创建过报告</p>
                <Link href="/report/new">
                  <Button variant="outline" className="mt-4 gap-2">
                    <Plus className="h-4 w-4" />
                    创建第一份成绩单
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {recentReports.map((report) => (
                  <Link
                    key={report.id}
                    href={`/report/${report.id}`}
                    className="flex items-center justify-between p-4 rounded-xl hover:bg-accent transition-colors duration-200 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                        <FileText className="h-4 w-4 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">
                          {report.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {report.class_name} · {report.exam_name} ·{" "}
                          {report.subjects?.length || 0} 科
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge variant="secondary" className="text-xs">
                        {SCHOOL_TYPE_LABELS[report.school_type] || report.school_type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(report.created_at).toLocaleDateString("zh-CN")}
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
