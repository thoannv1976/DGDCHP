"use client";
import * as React from "react";
import { useSearchParams } from "next/navigation";
import { apiJson } from "@/lib/api-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreRadarChart } from "@/components/score-radar-chart";
import type { EvaluationDoc } from "@/lib/schemas/evaluation";
import type { Rubric } from "@/lib/schemas/rubric";
import { formatDate } from "@/lib/utils";

interface Props {
  params: { id: string };
}

export default function ComparePage({ params }: Props): JSX.Element {
  const search = useSearchParams();
  const groupId = search.get("group");
  const [items, setItems] = React.useState<EvaluationDoc[] | null>(null);
  const [rubric, setRubric] = React.useState<Rubric | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [otherId, setOtherId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!groupId) {
      setErr("Thiếu nhóm phiên bản để so sánh.");
      return;
    }
    Promise.all([
      apiJson<{ items: EvaluationDoc[] }>(`/api/evaluations/group/${groupId}`),
      apiJson<{ rubric: Rubric }>("/api/rubrics"),
    ])
      .then(([a, b]) => {
        setItems(a.items);
        setRubric(b.rubric);
        const other = a.items.find((it) => it.id !== params.id && it.result);
        if (other) setOtherId(other.id);
      })
      .catch((e: Error) => setErr(e.message));
  }, [groupId, params.id]);

  if (err) return <p className="text-destructive">{err}</p>;
  if (!items || !rubric) return <p className="text-muted-foreground">Đang tải...</p>;

  const current = items.find((it) => it.id === params.id);
  const other = items.find((it) => it.id === otherId);

  if (!current || !current.result) {
    return <p className="text-muted-foreground">Đánh giá hiện tại chưa có kết quả.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">So sánh phiên bản</h1>
        <p className="text-sm text-muted-foreground">
          Nhóm: <span className="font-medium">{groupId}</span>
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Chọn phiên bản để so sánh</CardTitle>
        </CardHeader>
        <CardContent>
          <select
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
            value={otherId ?? ""}
            onChange={(e) => setOtherId(e.target.value || null)}
          >
            <option value="">— Chọn phiên bản —</option>
            {items
              .filter((it) => it.id !== params.id && it.result)
              .map((it) => (
                <option key={it.id} value={it.id}>
                  {it.fileName} · {formatDate(it.createdAt)} ·{" "}
                  {it.result?.totalScore.toFixed(1)}/10
                </option>
              ))}
          </select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Radar so sánh</CardTitle>
        </CardHeader>
        <CardContent>
          <ScoreRadarChart
            rubric={rubric}
            result={current.result}
            compareResult={other?.result}
            compareLabel={other?.fileName}
          />
        </CardContent>
      </Card>

      {other?.result && (
        <Card>
          <CardHeader>
            <CardTitle>Bảng so sánh điểm</CardTitle>
          </CardHeader>
          <CardContent>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2 text-left">Tiêu chí</th>
                  <th className="py-2 text-right">{current.fileName}</th>
                  <th className="py-2 text-right">{other.fileName}</th>
                  <th className="py-2 text-right">Δ</th>
                </tr>
              </thead>
              <tbody>
                {rubric.criteria.map((c) => {
                  const a = current.result?.scores[c.key]?.score ?? 0;
                  const b = other.result?.scores[c.key]?.score ?? 0;
                  const diff = a - b;
                  return (
                    <tr key={c.key} className="border-b">
                      <td className="py-2">{c.label}</td>
                      <td className="py-2 text-right">{a.toFixed(1)}</td>
                      <td className="py-2 text-right">{b.toFixed(1)}</td>
                      <td
                        className={`py-2 text-right ${
                          diff > 0
                            ? "text-emerald-600"
                            : diff < 0
                              ? "text-destructive"
                              : ""
                        }`}
                      >
                        {diff > 0 ? "+" : ""}
                        {diff.toFixed(1)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
