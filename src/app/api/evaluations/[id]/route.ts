import { NextResponse } from "next/server";
import { handleRouteError, jsonError, newRequestId } from "@/lib/api-helpers";
import { requireUser } from "@/lib/firebase/auth-server";
import { deleteEvaluation, getEvaluation } from "@/lib/evaluations/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Ctx {
  params: { id: string };
}

export async function GET(req: Request, { params }: Ctx): Promise<NextResponse> {
  const reqId = newRequestId();
  try {
    const user = await requireUser(req);
    const item = await getEvaluation(params.id, user.uid);
    if (!item) return jsonError("Không tìm thấy đánh giá.", 404);
    return NextResponse.json({ item });
  } catch (err) {
    return handleRouteError(err, reqId);
  }
}

export async function DELETE(req: Request, { params }: Ctx): Promise<NextResponse> {
  const reqId = newRequestId();
  try {
    const user = await requireUser(req);
    const ok = await deleteEvaluation(params.id, user.uid);
    if (!ok) return jsonError("Không tìm thấy đánh giá.", 404);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, reqId);
  }
}
