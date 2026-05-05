"use client";
import * as React from "react";
import { apiJson } from "@/lib/api-client";
import { EvaluationReport } from "@/components/evaluation-report";
import type { EvaluationDoc } from "@/lib/schemas/evaluation";
import type { Rubric } from "@/lib/schemas/rubric";

interface Props {
  params: { id: string };
}

export default function EvaluationDetailPage({ params }: Props): JSX.Element {
  const [evalDoc, setEvalDoc] = React.useState<EvaluationDoc | null>(null);
  const [rubric, setRubric] = React.useState<Rubric | null>(null);
  const [err, setErr] = React.useState<string | null>(null);

  React.useEffect(() => {
    Promise.all([
      apiJson<{ item: EvaluationDoc }>(`/api/evaluations/${params.id}`),
      apiJson<{ rubric: Rubric }>("/api/rubrics"),
    ])
      .then(([a, b]) => {
        setEvalDoc(a.item);
        setRubric(b.rubric);
      })
      .catch((e: Error) => setErr(e.message));
  }, [params.id]);

  if (err) return <p className="text-destructive">{err}</p>;
  if (!evalDoc || !rubric) return <p className="text-muted-foreground">Đang tải...</p>;

  return <EvaluationReport evaluation={evalDoc} rubric={rubric} />;
}
