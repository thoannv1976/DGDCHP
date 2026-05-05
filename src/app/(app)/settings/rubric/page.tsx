"use client";
import * as React from "react";
import { apiJson } from "@/lib/api-client";
import { useAuth } from "@/components/providers/auth-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { Criterion, Rubric } from "@/lib/schemas/rubric";

export default function RubricSettingsPage(): JSX.Element {
  const { isAdmin, loading } = useAuth();
  const [rubric, setRubric] = React.useState<Rubric | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [savedAt, setSavedAt] = React.useState<number | null>(null);

  React.useEffect(() => {
    apiJson<{ rubric: Rubric }>("/api/rubrics")
      .then((d) => setRubric(d.rubric))
      .catch((e: Error) => setErr(e.message));
  }, []);

  if (loading) return <p className="text-muted-foreground">Đang tải...</p>;
  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="py-8">
          <p className="text-destructive">
            Chỉ admin mới có quyền chỉnh sửa rubric. Liên hệ quản trị viên hệ thống nếu cần.
          </p>
        </CardContent>
      </Card>
    );
  }
  if (err) return <p className="text-destructive">{err}</p>;
  if (!rubric) return <p className="text-muted-foreground">Đang tải...</p>;

  const updateCriterion = (idx: number, patch: Partial<Criterion>): void => {
    setRubric((r) => {
      if (!r) return r;
      const criteria = r.criteria.map((c, i) => (i === idx ? { ...c, ...patch } : c));
      return { ...r, criteria };
    });
  };

  const onSave = async (): Promise<void> => {
    if (!rubric) return;
    setSaving(true);
    setErr(null);
    try {
      const updated = await apiJson<{ rubric: Rubric }>("/api/rubrics", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: rubric.name,
          criteria: rubric.criteria,
          isActive: rubric.isActive,
        }),
      });
      setRubric(updated.rubric);
      setSavedAt(Date.now());
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Lưu thất bại.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Cấu hình Rubric</h1>
        <p className="text-sm text-muted-foreground">
          Phiên bản hiện tại: v{rubric.version}. Mọi thay đổi sẽ tăng số phiên bản.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Thông tin chung</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="rubric-name">Tên rubric</Label>
            <Input
              id="rubric-name"
              value={rubric.name}
              onChange={(e) => setRubric({ ...rubric, name: e.target.value })}
              maxLength={200}
            />
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {rubric.criteria.map((c, idx) => (
          <Card key={c.key}>
            <CardHeader>
              <CardTitle className="text-base">
                Tiêu chí {idx + 1}: {c.label} <span className="text-muted-foreground">({c.key})</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label>Tên hiển thị</Label>
                <Input
                  value={c.label}
                  onChange={(e) => updateCriterion(idx, { label: e.target.value })}
                  maxLength={200}
                />
              </div>
              <div className="space-y-2">
                <Label>Mô tả</Label>
                <Textarea
                  value={c.description}
                  onChange={(e) => updateCriterion(idx, { description: e.target.value })}
                  maxLength={1000}
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Điểm tối đa</Label>
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    value={c.maxScore}
                    onChange={(e) =>
                      updateCriterion(idx, { maxScore: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Trọng số</Label>
                  <Input
                    type="number"
                    min={0}
                    max={10}
                    step={0.1}
                    value={c.weight}
                    onChange={(e) =>
                      updateCriterion(idx, { weight: Number(e.target.value) })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={onSave} disabled={saving}>
          {saving ? "Đang lưu..." : "Lưu thay đổi"}
        </Button>
        {err && <span className="text-sm text-destructive">{err}</span>}
        {savedAt && !err && (
          <span className="text-sm text-emerald-600">Đã lưu lúc {new Date(savedAt).toLocaleTimeString("vi-VN")}</span>
        )}
      </div>
    </div>
  );
}
