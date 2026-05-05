import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Criterion } from "@/lib/schemas/rubric";
import type { CriterionScore } from "@/lib/schemas/evaluation";

interface Props {
  criterion: Criterion;
  score: CriterionScore | undefined;
}

export function CriterionCard({ criterion, score }: Props): JSX.Element {
  const value = score?.score ?? 0;
  const tone =
    value >= 8 ? "success" : value >= 6 ? "default" : value >= 4 ? "warning" : "destructive";
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{criterion.label}</CardTitle>
          <Badge variant={tone}>
            {value.toFixed(1)} / {criterion.maxScore}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">{criterion.description}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {score ? (
          <>
            <p className="text-sm leading-relaxed">{score.comments}</p>
            {score.suggestions.length > 0 && (
              <div className="rounded-md bg-amber-50 p-3">
                <p className="mb-1 text-xs font-semibold text-amber-900">Gợi ý cải thiện</p>
                <ul className="ml-4 list-disc space-y-1 text-sm text-amber-900">
                  {score.suggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Chưa có đánh giá cho tiêu chí này.</p>
        )}
      </CardContent>
    </Card>
  );
}
