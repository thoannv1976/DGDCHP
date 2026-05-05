import { NextResponse } from "next/server";
import { handleRouteError, newRequestId } from "@/lib/api-helpers";
import { requireUser } from "@/lib/firebase/auth-server";
import { listByGroup } from "@/lib/evaluations/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Ctx {
  params: { groupId: string };
}

export async function GET(req: Request, { params }: Ctx): Promise<NextResponse> {
  const reqId = newRequestId();
  try {
    const user = await requireUser(req);
    const items = await listByGroup(user.uid, params.groupId);
    return NextResponse.json({ items });
  } catch (err) {
    return handleRouteError(err, reqId);
  }
}
