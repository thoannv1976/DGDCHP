import { NextResponse } from "next/server";
import { handleRouteError, jsonError, newRequestId } from "@/lib/api-helpers";
import { requireUser } from "@/lib/firebase/auth-server";
import { getEvaluation } from "@/lib/evaluations/repository";
import { getRubricById, getActiveRubric } from "@/lib/rubric/repository";
import { renderEvaluationPdf } from "@/lib/pdf-export";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Ctx {
  params: { id: string };
}

export async function GET(req: Request, { params }: Ctx): Promise<NextResponse> {
  const reqId = newRequestId();
  try {
    const user = await requireUser(req);
    const evalDoc = await getEvaluation(params.id, user.uid);
    if (!evalDoc) return jsonError("Không tìm thấy đánh giá.", 404);
    if (!evalDoc.result) return jsonError("Đánh giá chưa hoàn tất.", 409);

    const rubric =
      (await getRubricById(evalDoc.rubricId)) ?? (await getActiveRubric());
    const buffer = await renderEvaluationPdf({ evaluation: evalDoc, rubric });

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="evaluation-${params.id}.pdf"`,
        "Cache-Control": "private, max-age=0, no-store",
      },
    });
  } catch (err) {
    return handleRouteError(err, reqId);
  }
}
