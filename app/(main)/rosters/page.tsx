"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  DialogTrigger,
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
import { Users, Plus, Trash2, Pencil, X, Check, School } from "lucide-react";
import type { Roster, StudentEntry } from "@/types";
import { SCHOOL_TYPE_LABELS } from "@/lib/subjects";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function RostersPage() {
  const { request } = useApi();
  const [rosters, setRosters] = useState<Roster[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formName, setFormName] = useState("");
  const [formSchoolType, setFormSchoolType] = useState<"primary" | "middle">("primary");
  const [formStudents, setFormStudents] = useState<StudentEntry[]>([
    { name: "", student_id: "" },
  ]);

  async function loadRosters() {
    const res = await request<{ rosters: Roster[] }>("/api/rosters");
    if (res.ok && res.data) {
      setRosters(res.data.rosters);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadRosters();
  }, []);

  function openNew() {
    setEditingId(null);
    setFormName("");
    setFormSchoolType("primary");
    setFormStudents([{ name: "", student_id: "" }]);
    setDialogOpen(true);
  }

  function openEdit(roster: Roster) {
    setEditingId(roster.id);
    setFormName(roster.name);
    setFormSchoolType(roster.school_type);
    setFormStudents(
      roster.students.length > 0
        ? roster.students
        : [{ name: "", student_id: "" }]
    );
    setDialogOpen(true);
  }

  function addRow() {
    setFormStudents([...formStudents, { name: "", student_id: "" }]);
  }

  function removeRow(idx: number) {
    if (formStudents.length <= 1) return;
    setFormStudents(formStudents.filter((_, i) => i !== idx));
  }

  function updateStudent(
    idx: number,
    field: "name" | "student_id",
    value: string
  ) {
    setFormStudents(
      formStudents.map((s, i) =>
        i === idx ? { ...s, [field]: value } : s
      )
    );
  }

  async function handleSave() {
    const valid = formStudents.filter((s) => s.name.trim());
    if (!formName.trim() || valid.length === 0) {
      toast.error("请填写名单名称和至少一名学生");
      return;
    }

    if (editingId) {
      const res = await request(`/api/rosters/${editingId}`, {
        method: "PUT",
        body: JSON.stringify({
          name: formName,
          schoolType: formSchoolType,
          students: valid,
        }),
      });
      if (res.ok) {
        toast.success("名单已更新");
        setDialogOpen(false);
        loadRosters();
      } else {
        toast.error(res.error || "更新失败");
      }
    } else {
      const res = await request("/api/rosters", {
        method: "POST",
        body: JSON.stringify({
          name: formName,
          schoolType: formSchoolType,
          students: valid,
        }),
      });
      if (res.ok) {
        toast.success("名单已创建");
        setDialogOpen(false);
        loadRosters();
      } else {
        toast.error(res.error || "创建失败");
      }
    }
  }

  async function handleDelete(id: number) {
    const res = await request(`/api/rosters/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("名单已删除");
      loadRosters();
    } else {
      toast.error(res.error || "删除失败");
    }
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">预设名单</h1>
          <p className="text-muted-foreground text-sm mt-1">
            管理班级学生名单，新建报告时可直接加载
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { if (open) openNew(); else setDialogOpen(false); }}>
          <Button onClick={openNew} className="gap-2">
            <Plus className="h-4 w-4" />
            新建名单
          </Button>
          <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingId ? "编辑名单" : "新建名单"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label>名单名称</Label>
                <Input
                  placeholder="如：三年级1班"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>学段</Label>
                <Select
                  value={formSchoolType}
                  onValueChange={(v) =>
                    setFormSchoolType(v as "primary" | "middle")
                  }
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
                <div className="flex items-center justify-between">
                  <Label>学生列表</Label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addRow}
                    className="h-7 text-xs gap-1"
                  >
                    <Plus className="h-3 w-3" />添加行
                  </Button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  <AnimatePresence>
                    {formStudents.map((s, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        className="flex items-center gap-2"
                      >
                        <Input
                          placeholder="学号"
                          value={s.student_id}
                          onChange={(e) =>
                            updateStudent(idx, "student_id", e.target.value)
                          }
                          className="w-24 h-9 text-sm"
                        />
                        <Input
                          placeholder="学生姓名"
                          value={s.name}
                          onChange={(e) =>
                            updateStudent(idx, "name", e.target.value)
                          }
                          className="flex-1 h-9 text-sm"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 shrink-0"
                          onClick={() => removeRow(idx)}
                        >
                          <X className="h-4 w-4 text-muted-foreground" />
                        </Button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
              <Button onClick={handleSave} className="w-full gap-2">
                <Check className="h-4 w-4" />
                保存名单
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </motion.div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : rosters.length === 0 ? (
        <motion.div variants={item} className="text-center py-16">
          <Users className="h-14 w-14 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-lg">还没有预设名单</p>
          <p className="text-muted-foreground/60 text-sm mt-1">
            新建名单后可快速加载学生信息
          </p>
        </motion.div>
      ) : (
        <motion.div variants={item} className="grid gap-3">
          {rosters.map((roster) => (
            <motion.div
              key={roster.id}
              variants={item}
              whileHover={{ scale: 1.005 }}
            >
              <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                      <School className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium">{roster.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {SCHOOL_TYPE_LABELS[roster.school_type]} ·{" "}
                        {roster.students.length} 名学生
                      </p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {roster.students.length}人
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => openEdit(roster)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(roster.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
