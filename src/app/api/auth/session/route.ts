import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase/admin";
import { handleRouteError, jsonError, newRequestId } from "@/lib/api-helpers";
import { COLLECTIONS, ROLES } from "@/lib/constants";
import { adminDb } from "@/lib/firebase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000;

export async function POST(req: Request): Promise<NextResponse> {
  const reqId = newRequestId();
  try {
    const { idToken } = (await req.json()) as { idToken?: string };
    if (!idToken) return jsonError("Thiếu idToken.", 400);

    const decoded = await adminAuth().verifyIdToken(idToken, true);
    const sessionCookie = await adminAuth().createSessionCookie(idToken, {
      expiresIn: SESSION_DURATION_MS,
    });

    await adminDb()
      .collection(COLLECTIONS.USERS)
      .doc(decoded.uid)
      .set(
        {
          email: decoded.email ?? null,
          displayName: decoded.name ?? null,
          photoURL: decoded.picture ?? null,
          role: decoded.role === ROLES.ADMIN ? ROLES.ADMIN : ROLES.USER,
          updatedAt: Date.now(),
        },
        { merge: true },
      );

    cookies().set("__session", sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DURATION_MS / 1000,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, reqId);
  }
}

export async function DELETE(): Promise<NextResponse> {
  cookies().delete("__session");
  return NextResponse.json({ ok: true });
}
