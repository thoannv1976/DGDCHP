import { NextResponse } from "next/server";
import { handleRouteError, jsonError, newRequestId } from "@/lib/api-helpers";
import { requireUser } from "@/lib/firebase/auth-server";
import { isAllowedMime, parseSyllabus } from "@/lib/parsers";
import { evaluateSyllabus } from "@/lib/claude/evaluate";
import { getActiveRubric } from "@/lib/rubric/repository";
import { uploadSyllabusBuffer } from "@/lib/storage";
import { checkAndIncrementRateLimit } from "@/lib/rate-limit";
import {
  createEvaluation,
  listEvaluations,
  updateEvaluation,
} from "@/lib/evaluations/repository";
import { MAX_FILE_SIZE_BYTES, MAX_TEXT_CHARS } from "@/lib/constants";
import type { AllowedMimeType } from "@/lib/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 90;

export async function GET(req: Request): Promise<NextResponse> {
  const reqId = newRequestId();
  try {
    const user = await requireUser(req);
    const items = await listEvaluations(user.uid);
    return NextResponse.json({ items });
  } catch (err) {
    return handleRouteError(err, reqId);
  }
}

export async function POST(req: Request): Promise<NextResponse> {
  const reqId = newRequestId();
  try {
    const user = await requireUser(req);

    const formData = await req.formData();
    const file = formData.get("file");
    const syllabusGroupId = formData.get("syllabusGroupId");

    if (!(file instanceof File)) {
      return jsonError("Thiếu file đề cương.", 400);
    }
    if (file.size === 0) return jsonError("File rỗng.", 400);
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return jsonError("File vượt quá giới hạn 10MB.", 400);
    }
    if (!isAllowedMime(file.type)) {
      return jsonError("Định dạng file không được hỗ trợ. Chỉ chấp nhận PDF hoặc DOCX.", 400);
    }
    const mimeType: AllowedMimeType = file.type;

    await checkAndIncrementRateLimit(user.uid);

    const buffer = Buffer.from(await file.arrayBuffer());
    const text = await parseSyllabus(buffer, mimeType);

    const rubric = await getActiveRubric();
    const { storagePath } = await uploadSyllabusBuffer(user.uid, buffer, mimeType);

    const now = Date.now();
    const evalId = await createEvaluation({
      ownerId: user.uid,
      fileName: file.name,
      fileSize: file.size,
      mimeType,
      storagePath,
      rubricId: rubric.id,
      rubricVersion: rubric.version,
      status: "pending",
      syllabusGroupId:
        typeof syllabusGroupId === "string" && syllabusGroupId.length > 0
          ? syllabusGroupId
          : undefined,
      createdAt: now,
    });

    try {
      const result = await evaluateSyllabus(rubric, text.slice(0, MAX_TEXT_CHARS));
      await updateEvaluation(evalId, {
        status: "completed",
        result,
        completedAt: Date.now(),
      });
      return NextResponse.json({ id: evalId, result });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unknown evaluation error";
      await updateEvaluation(evalId, {
        status: "failed",
        error: message.slice(0, 500),
        completedAt: Date.now(),
      });
      throw err;
    }
  } catch (err) {
    return handleRouteError(err, reqId);
  }
}
