"use client";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CriterionCard } from "@/components/criterion-card";
import { ScoreRadarChart } from "@/components/score-radar-chart";
import type { EvaluationDoc } from "@/lib/schemas/evaluation";
import type { Rubric } from "@/lib/schemas/rubric";
import { formatDate, formatBytes } from "@/lib/utils";

interface Props {
  evaluation: EvaluationDoc;
  rubric: Rubric;
}

export function EvaluationReport({ evaluation, rubric }: Props): JSX.Element {
  const result = evaluation.result;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Báo cáo: {evaluation.fileName}</h1>
          <p className="text-sm text-muted-foreground">
            {formatDate(evaluation.createdAt)} · {formatBytes(evaluation.fileSize)} · Rubric{" "}
            <span className="font-medium">{rubric.name}</span> v{evaluation.rubricVersion}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/api/evaluations/${evaluation.id}/pdf`} target="_blank">
              Xuất PDF
            </Link>
          </Button>
          {evaluation.syllabusGroupId && (
            <Button asChild variant="outline">
              <Link
                href={`/evaluations/${evaluation.id}/compare?group=${evaluation.syllabusGroupId}`}
              >
                So sánh phiên bản
              </Link>
            </Button>
          )}
        </div>
      </div>

      {!result ? (
        <Card>
          <CardContent className="py-8">
            {evaluation.status === "failed" ? (
              <div className="space-y-2">
                <Badge variant="destructive">Đánh giá thất bại</Badge>
                <p className="text-sm text-muted-foreground">
                  {evaluation.error ?? "Không rõ nguyên nhân."}
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground">Đang xử lý...</p>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Điểm tổng</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-6 md:grid-cols-2">
              <div className="flex flex-col items-center justify-center gap-1">
                <span className="text-6xl font-bold text-primary">
                  {result.totalScore.toFixed(1)}
                </span>
                <span className="text-muted-foreground">/ 10</span>
                <p className="mt-4 text-center text-sm">{result.summary}</p>
              </div>
              <ScoreRadarChart rubric={rubric} result={result} />
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {rubric.criteria.map((c) => (
              <CriterionCard key={c.key} criterion={c} score={result.scores[c.key]} />
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-emerald-700">Điểm mạnh</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="ml-4 list-disc space-y-2 text-sm">
                  {result.strengthsHighlights.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-amber-700">Vùng cần cải thiện</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="ml-4 list-disc space-y-2 text-sm">
                  {result.improvementAreas.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
