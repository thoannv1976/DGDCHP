import { z } from "zod";
import { CRITERION_KEYS } from "@/lib/constants";

export const CriterionKeySchema = z.enum(CRITERION_KEYS);

export const CriterionSchema = z.object({
  key: CriterionKeySchema,
  label: z.string().min(1).max(200),
  description: z.string().min(1).max(1000),
  maxScore: z.number().int().min(1).max(100),
  weight: z.number().min(0).max(10),
});
export type Criterion = z.infer<typeof CriterionSchema>;

export const RubricSchema = z.object({
  id: z.string().min(1).max(100),
  name: z.string().min(1).max(200),
  version: z.number().int().positive(),
  isActive: z.boolean(),
  criteria: z.array(CriterionSchema).min(1).max(20),
});
export type Rubric = z.infer<typeof RubricSchema>;

export const RubricUpdateSchema = RubricSchema.pick({
  name: true,
  criteria: true,
}).extend({
  isActive: z.boolean().optional(),
});
export type RubricUpdate = z.infer<typeof RubricUpdateSchema>;
