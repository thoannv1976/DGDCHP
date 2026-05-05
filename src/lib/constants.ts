export const APP_NAME = "Đánh giá đề cương học phần";

export const CLAUDE_MODEL = "claude-sonnet-4-5";
export const CLAUDE_MAX_TOKENS = 4096;
export const CLAUDE_TIMEOUT_MS = 60_000;

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;
export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];

export const MIME_TO_EXT: Record<AllowedMimeType, string> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

export const MAX_TEXT_CHARS = 60_000;

export const RATE_LIMIT_PER_MINUTE = 10;
export const RATE_LIMIT_PER_DAY = 100;
export const MINUTE_MS = 60 * 1000;
export const DAY_MS = 24 * 60 * 60 * 1000;

export const DEFAULT_RUBRIC_ID = "default-v1";

export const CRITERION_KEYS = [
  "objectives",
  "outcomes",
  "content",
  "teaching",
  "assessment",
  "references",
] as const;
export type CriterionKey = (typeof CRITERION_KEYS)[number];

export const CRITERION_LABELS: Record<CriterionKey, string> = {
  objectives: "Mục tiêu học phần",
  outcomes: "Chuẩn đầu ra",
  content: "Nội dung học phần",
  teaching: "Phương pháp giảng dạy",
  assessment: "Phương pháp đánh giá",
  references: "Tài liệu tham khảo",
};

export const STORAGE_PREFIX = "syllabi";

export const ROLES = {
  USER: "user",
  ADMIN: "admin",
} as const;
export type UserRole = (typeof ROLES)[keyof typeof ROLES];

export const COLLECTIONS = {
  USERS: "users",
  RUBRICS: "rubrics",
  EVALUATIONS: "evaluations",
  RATE_LIMITS: "rateLimits",
} as const;
