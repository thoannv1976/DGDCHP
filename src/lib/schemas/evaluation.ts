import { z } from "zod";
import { CriterionKeySchema } from "./rubric";

export const CriterionScoreSchema = z.object({
  score: z.number().min(0).max(10),
  comments: z.string().min(1).max(4000),
  suggestions: z.array(z.string().min(1).max(1000)).max(20).default([]),
});
export type CriterionScore = z.infer<typeof CriterionScoreSchema>;

export const EvaluationResultSchema = z.object({
  totalScore: z.number().min(0).max(10),
  scores: z.record(CriterionKeySchema, CriterionScoreSchema),
  summary: z.string().min(1).max(4000),
  strengthsHighlights: z.array(z.string().min(1).max(1000)).max(20).default([]),
  improvementAreas: z.array(z.string().min(1).max(1000)).max(20).default([]),
});
export type EvaluationResult = z.infer<typeof EvaluationResultSchema>;

export const EvaluationStatusSchema = z.enum(["pending", "completed", "failed"]);
export type EvaluationStatus = z.infer<typeof EvaluationStatusSchema>;

export const EvaluationDocSchema = z.object({
  id: z.string(),
  ownerId: z.string(),
  fileName: z.string(),
  fileSize: z.number().int().nonnegative(),
  mimeType: z.string(),
  storagePath: z.string(),
  rubricId: z.string(),
  rubricVersion: z.number().int().positive(),
  status: EvaluationStatusSchema,
  result: EvaluationResultSchema.optional(),
  error: z.string().optional(),
  syllabusGroupId: z.string().optional(),
  createdAt: z.number(),
  completedAt: z.number().optional(),
});
export type EvaluationDoc = z.infer<typeof EvaluationDocSchema>;
