import { DEFAULT_RUBRIC_ID } from "@/lib/constants";
import type { Rubric } from "@/lib/schemas/rubric";

export const DEFAULT_RUBRIC: Rubric = {
  id: DEFAULT_RUBRIC_ID,
  name: "Đánh giá đề cương học phần - Mặc định",
  version: 1,
  isActive: true,
  criteria: [
    {
      key: "objectives",
      label: "Mục tiêu học phần",
      description: "Rõ ràng, đo lường được, phù hợp chương trình đào tạo.",
      maxScore: 10,
      weight: 1,
    },
    {
      key: "outcomes",
      label: "Chuẩn đầu ra",
      description: "Có CDIO/Bloom, kết nối với mục tiêu học phần và CTĐT.",
      maxScore: 10,
      weight: 1,
    },
    {
      key: "content",
      label: "Nội dung học phần",
      description: "Cấu trúc logic, đủ rộng, cập nhật kiến thức mới.",
      maxScore: 10,
      weight: 1,
    },
    {
      key: "teaching",
      label: "Phương pháp giảng dạy",
      description: "Đa dạng, phù hợp chuẩn đầu ra và đặc thù học phần.",
      maxScore: 10,
      weight: 1,
    },
    {
      key: "assessment",
      label: "Phương pháp đánh giá",
      description: "Rubric rõ, trọng số hợp lý, đo được chuẩn đầu ra.",
      maxScore: 10,
      weight: 1,
    },
    {
      key: "references",
      label: "Tài liệu tham khảo",
      description: "Mới, đa dạng nguồn, đủ cho từng nội dung học phần.",
      maxScore: 10,
      weight: 1,
    },
  ],
};
