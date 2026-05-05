"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
} from "@/lib/constants";
import { formatBytes } from "@/lib/utils";

export default function UploadPage(): JSX.Element {
  const router = useRouter();
  const [file, setFile] = React.useState<File | null>(null);
  const [groupId, setGroupId] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setErr(null);
    if (!file) {
      setErr("Vui lòng chọn file.");
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErr("File vượt quá 10MB.");
      return;
    }
    if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(file.type)) {
      setErr("Chỉ hỗ trợ PDF hoặc DOCX.");
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (groupId.trim()) fd.append("syllabusGroupId", groupId.trim());
      const res = await apiFetch("/api/evaluations", { method: "POST", body: fd });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok || !data.id) {
        throw new Error(data.error ?? "Đánh giá thất bại.");
      }
      router.push(`/evaluations/${data.id}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Đánh giá thất bại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Tải lên đề cương học phần</CardTitle>
          <CardDescription>
            Hỗ trợ PDF hoặc DOCX, tối đa {formatBytes(MAX_FILE_SIZE_BYTES)}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-2">
              <Label htmlFor="file">File đề cương</Label>
              <Input
                id="file"
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                required
              />
              {file && (
                <p className="text-xs text-muted-foreground">
                  {file.name} · {formatBytes(file.size)}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="group">
                Mã nhóm phiên bản (tuỳ chọn — để so sánh các bản chỉnh sửa cùng học phần)
              </Label>
              <Input
                id="group"
                placeholder="VD: CS101-2026"
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                maxLength={100}
              />
            </div>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <Button type="submit" disabled={submitting} size="lg" className="w-full">
              {submitting ? "Đang phân tích bằng AI..." : "Bắt đầu đánh giá"}
            </Button>
            {submitting && (
              <p className="text-xs text-muted-foreground">
                Quá trình này có thể mất 30-60 giây tuỳ độ dài đề cương.
              </p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
