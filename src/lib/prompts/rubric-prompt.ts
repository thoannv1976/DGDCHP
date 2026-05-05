import type { Rubric } from "@/lib/schemas/rubric";

export function buildRubricBlock(rubric: Rubric): string {
  const lines = rubric.criteria.map((c, idx) => {
    return `${idx + 1}. KEY="${c.key}" | ${c.label} (tối đa ${c.maxScore} điểm, trọng số ${c.weight})\n   ${c.description}`;
  });
  return `RUBRIC: "${rubric.name}" (v${rubric.version})\n${lines.join("\n")}`;
}

export function buildUserPrompt(rubric: Rubric, syllabusText: string): string {
  return `${buildRubricBlock(rubric)}

------- ĐỀ CƯƠNG HỌC PHẦN -------
${syllabusText}
------- HẾT ĐỀ CƯƠNG -------

Hãy đánh giá đề cương trên theo rubric. Trả về JSON đúng format đã quy định, key của "scores" PHẢI khớp KEY của từng tiêu chí trong rubric (${rubric.criteria.map((c) => c.key).join(", ")}).`;
}
