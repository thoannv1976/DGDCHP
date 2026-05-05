"use client";
import * as React from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { EvaluationResult } from "@/lib/schemas/evaluation";
import type { Rubric } from "@/lib/schemas/rubric";

interface Props {
  rubric: Rubric;
  result: EvaluationResult;
  compareResult?: EvaluationResult;
  compareLabel?: string;
}

export function ScoreRadarChart({ rubric, result, compareResult, compareLabel }: Props): JSX.Element {
  const data = rubric.criteria.map((c) => ({
    criterion: c.label,
    current: result.scores[c.key]?.score ?? 0,
    compare: compareResult?.scores[c.key]?.score ?? 0,
    fullMark: c.maxScore,
  }));

  return (
    <div className="h-[360px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="criterion" tick={{ fontSize: 12 }} />
          <PolarRadiusAxis angle={90} domain={[0, 10]} />
          <Tooltip />
          <Radar
            name="Điểm hiện tại"
            dataKey="current"
            stroke="#2563eb"
            fill="#2563eb"
            fillOpacity={0.4}
          />
          {compareResult && (
            <Radar
              name={compareLabel ?? "Phiên bản so sánh"}
              dataKey="compare"
              stroke="#f59e0b"
              fill="#f59e0b"
              fillOpacity={0.25}
            />
          )}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
