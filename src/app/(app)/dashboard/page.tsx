"use client";
import * as React from "react";
import Link from "next/link";
import { apiJson } from "@/lib/api-client";
import type { EvaluationDoc } from "@/lib/schemas/evaluation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatBytes } from "@/lib/utils";

export default function DashboardPage(): JSX.Element {
  const [items, setItems] = React.useState<EvaluationDoc[] | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  React.useEffect(() => {
    apiJson<{ items: EvaluationDoc[] }>("/api/evaluations")
      .then((d) => setItems(d.items))
      .catch((e: Error) => setErr(e.message));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Lịch sử đánh giá</h1>
          <p className="text-sm text-muted-foreground">
            Tất cả đề cương bạn đã tải lên và kết quả phân tích.
          </p>
        </div>
        <Button asChild>
          <Link href="/upload">+ Đánh giá mới</Link>
        </Button>
      </div>

      {err && <p className="text-destructive">{err}</p>}
      {items === null && !err && <p className="text-muted-foreground">Đang tải...</p>}

      {items && items.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Chưa có đánh giá nào. Hãy bắt đầu bằng cách tải lên đề cương đầu tiên.
          </CardContent>
        </Card>
      )}

      {items && items.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((it) => (
            <EvalCard key={it.id} item={it} />
          ))}
        </div>
      )}
    </div>
  );
}

function EvalCard({ item }: { item: EvaluationDoc }): JSX.Element {
  const total = item.result?.totalScore;
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{item.fileName}</CardTitle>
          <StatusBadge status={item.status} />
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="text-sm text-muted-foreground">
          {formatDate(item.createdAt)} · {formatBytes(item.fileSize)}
        </div>
        {typeof total === "number" && (
          <div className="text-2xl font-bold text-primary">{total.toFixed(1)} / 10</div>
        )}
        {item.error && (
          <p className="text-sm text-destructive">Lỗi: {item.error}</p>
        )}
        <div className="flex gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href={`/evaluations/${item.id}`}>Xem báo cáo</Link>
          </Button>
          {item.syllabusGroupId && (
            <Button asChild size="sm" variant="ghost">
              <Link
                href={`/evaluations/${item.id}/compare?group=${item.syllabusGroupId}`}
              >
                So sánh phiên bản
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: EvaluationDoc["status"] }): JSX.Element {
  if (status === "completed") return <Badge variant="success">Hoàn tất</Badge>;
  if (status === "failed") return <Badge variant="destructive">Lỗi</Badge>;
  return <Badge variant="secondary">Đang xử lý</Badge>;
}
