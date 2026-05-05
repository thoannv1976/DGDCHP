import "server-only";
import { cookies } from "next/headers";
import { adminAuth } from "./admin";
import { ROLES, type UserRole } from "@/lib/constants";

export interface AuthedUser {
  uid: string;
  email: string | null;
  name: string | null;
  picture: string | null;
  role: UserRole;
}

export async function verifyBearer(token: string): Promise<AuthedUser> {
  const decoded = await adminAuth().verifyIdToken(token, true);
  const role: UserRole = decoded.role === ROLES.ADMIN ? ROLES.ADMIN : ROLES.USER;
  return {
    uid: decoded.uid,
    email: decoded.email ?? null,
    name: (decoded.name as string | undefined) ?? null,
    picture: (decoded.picture as string | undefined) ?? null,
    role,
  };
}

export async function getUserFromRequest(req: Request): Promise<AuthedUser | null> {
  const header = req.headers.get("authorization") ?? req.headers.get("Authorization");
  if (header?.startsWith("Bearer ")) {
    const token = header.slice("Bearer ".length).trim();
    if (token.length > 0) {
      try {
        return await verifyBearer(token);
      } catch {
        return null;
      }
    }
  }
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get("__session")?.value;
  if (sessionCookie) {
    try {
      const decoded = await adminAuth().verifySessionCookie(sessionCookie, true);
      const role: UserRole = decoded.role === ROLES.ADMIN ? ROLES.ADMIN : ROLES.USER;
      return {
        uid: decoded.uid,
        email: decoded.email ?? null,
        name: (decoded.name as string | undefined) ?? null,
        picture: (decoded.picture as string | undefined) ?? null,
        role,
      };
    } catch {
      return null;
    }
  }
  return null;
}

export async function requireUser(req: Request): Promise<AuthedUser> {
  const user = await getUserFromRequest(req);
  if (!user) {
    throw new AuthError("UNAUTHORIZED", "Yêu cầu đăng nhập để tiếp tục.");
  }
  return user;
}

export async function requireAdmin(req: Request): Promise<AuthedUser> {
  const user = await requireUser(req);
  if (user.role !== ROLES.ADMIN) {
    throw new AuthError("FORBIDDEN", "Chỉ admin mới có quyền thực hiện hành động này.");
  }
  return user;
}

export class AuthError extends Error {
  public readonly code: "UNAUTHORIZED" | "FORBIDDEN";
  constructor(code: "UNAUTHORIZED" | "FORBIDDEN", message: string) {
    super(message);
    this.code = code;
  }
}
