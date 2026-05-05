import { NextResponse } from "next/server";
import { handleRouteError, newRequestId } from "@/lib/api-helpers";
import { requireAdmin, requireUser } from "@/lib/firebase/auth-server";
import { getActiveRubric, updateActiveRubric } from "@/lib/rubric/repository";
import { RubricUpdateSchema } from "@/lib/schemas/rubric";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request): Promise<NextResponse> {
  const reqId = newRequestId();
  try {
    await requireUser(req);
    const rubric = await getActiveRubric();
    return NextResponse.json({ rubric });
  } catch (err) {
    return handleRouteError(err, reqId);
  }
}

export async function PUT(req: Request): Promise<NextResponse> {
  const reqId = newRequestId();
  try {
    const admin = await requireAdmin(req);
    const body = await req.json();
    const input = RubricUpdateSchema.parse(body);
    const rubric = await updateActiveRubric(input, admin.uid);
    return NextResponse.json({ rubric });
  } catch (err) {
    return handleRouteError(err, reqId);
  }
}
