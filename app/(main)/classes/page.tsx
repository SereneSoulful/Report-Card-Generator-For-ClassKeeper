"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useApi } from "@/hooks/use-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { School, Plus, Trash2, Pencil, X, Check, Users, ArrowRight } from "lucide-react";
import type { SchoolType } from "@/types";
import { SCHOOL_TYPE_LABELS } from "@/lib/subjects";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

interface ClassData {
  id: number;
  name: string;
  grade: string;
  school_type: SchoolType;
  students: { name: string; student_id: string }[];
  created_at: string;
}

export default function ClassesPage() {
  const { request } = useApi();
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formName, setFormName] = useState("");
  const [formGrade, setFormGrade] = useState("");
  const [formSchoolType, setFormSchoolType] = useState<"primary" | "middle">("primary");
  const [formStudents, setFormStudents] = useState<{ name: string; student_id: string }[]>([
    { name: "", student_id: "" },
  ]);

  async function load() {
    const res = await request<{ classes: ClassData[] }>("/api/classes");
    if (res.ok && res.data) setClasses(res.data.classes);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  function openNew() {
    setEditingId(null);
    setFormName("");
    setFormGrade("");
    setFormSchoolType("primary");
    setFormStudents([{ name: "", student_id: "" }]);
    setDialogOpen(true);
  }

  function openEdit(cls: ClassData) {
    setEditingId(cls.id);
    setFormName(cls.name);
    setFormGrade(cls.grade);
    setFormSchoolType(cls.school_type);
    setFormStudents(cls.students.length > 0 ? cls.students : [{ name: "", student_id: "" }]);
    setDialogOpen(true);
  }

  async function handleSave() {
    const valid = formStudents.filter((s) => s.name.trim());
    if (!formName.trim() || !formGrade.trim() || valid.length === 0) {
      toast.error("请填写班级名称、年级和至少一名学生"); return;
    }
    const body = { name: formName, grade: formGrade, schoolType: formSchoolType, students: valid };
    const url = editingId ? `/api/classes/${editingId}` : "/api/classes";
    const res = await request(url, { method: editingId ? "PUT" : "POST", body: JSON.stringify(body) });
    if (res.ok) {
      toast.success(editingId ? "班级已更新" : "班级已创建");
      setDialogOpen(false);
      load();
    } else {
      toast.error(res.error || "操作失败");
    }
  }

  async function handleDelete(id: number) {
    const res = await request(`/api/classes/${id}`, { method: "DELETE" });
    if (res.ok) { toast.success("已删除"); load(); }
    else { toast.error(res.error || "删除失败"); }
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">班级管理</h1>
          <p className="text-muted-foreground text-sm mt-1">管理班级、学生，查看个人成绩分析</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { if (open) openNew(); else setDialogOpen(false); }}>
          <Button onClick={openNew} className="gap-2"><Plus className="h-4 w-4" />新建班级</Button>
          <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editingId ? "编辑班级" : "新建班级"}</DialogTitle></DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2"><Label>班级名称</Label><Input placeholder="如：三年级1班" value={formName} onChange={e => setFormName(e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>年级</Label><Input placeholder="如：三年级" value={formGrade} onChange={e => setFormGrade(e.target.value)} /></div>
                <div className="space-y-2"><Label>学段</Label>
                  <Select value={formSchoolType} onValueChange={v => setFormSchoolType(v as "primary" | "middle")}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="primary">小学</SelectItem><SelectItem value="middle">初中</SelectItem></SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>学生列表</Label>
                  <Button variant="outline" size="sm" onClick={() => setFormStudents([...formStudents, { name: "", student_id: "" }])} className="h-7 text-xs gap-1"><Plus className="h-3 w-3" />添加</Button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  <AnimatePresence>
                    {formStudents.map((s, idx) => (
                      <motion.div key={idx} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="flex items-center gap-2">
                        <Input placeholder="学号" value={s.student_id} onChange={e => setFormStudents(formStudents.map((x, i) => i === idx ? { ...x, student_id: e.target.value } : x))} className="w-24 h-9 text-sm" />
                        <Input placeholder="姓名" value={s.name} onChange={e => setFormStudents(formStudents.map((x, i) => i === idx ? { ...x, name: e.target.value } : x))} className="flex-1 h-9 text-sm" />
                        <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => { if (formStudents.length > 1) setFormStudents(formStudents.filter((_, i) => i !== idx)); }}><X className="h-4 w-4 text-muted-foreground" /></Button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
              <Button onClick={handleSave} className="w-full gap-2"><Check className="h-4 w-4" />保存班级</Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      {loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>
      ) : classes.length === 0 ? (
        <motion.div variants={item} className="text-center py-16">
          <School className="h-14 w-14 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-lg">还没有班级</p>
          <p className="text-muted-foreground/60 text-sm mt-1">创建班级后可以管理学生并查看个人成绩分析</p>
        </motion.div>
      ) : (
        <motion.div variants={item} className="grid gap-3">
          {classes.map((cls) => (
            <motion.div key={cls.id} variants={item} whileHover={{ scale: 1.005 }}>
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="flex items-center justify-between p-4">
                  <Link href={`/classes/${cls.id}`} className="flex items-center gap-3 min-w-0 flex-1 group">
                    <div className="p-2 rounded-lg bg-primary/10 shrink-0"><School className="h-5 w-5 text-primary" /></div>
                    <div className="min-w-0">
                      <p className="font-medium group-hover:text-primary transition-colors">{cls.name}</p>
                      <p className="text-xs text-muted-foreground">{cls.grade} · {SCHOOL_TYPE_LABELS[cls.school_type]}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs">{cls.students.length}人</Badge>
                    <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
                  </Link>
                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(cls)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDelete(cls.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
