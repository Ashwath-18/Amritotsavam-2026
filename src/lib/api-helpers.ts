import { NextResponse } from "next/server";
import { getSessionUser } from "./auth";
import type { SessionUser } from "./types";

export function jsonOk<T>(data: T, message = "Success", status = 200) {
  return NextResponse.json({ success: true, message, data }, { status });
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json(
    { success: false, message, data: null },
    { status }
  );
}

export async function requireSession(): Promise<
  { session: SessionUser; error: null } | { session: null; error: NextResponse }
> {
  const session = await getSessionUser();
  if (!session) {
    return { session: null, error: jsonError("Authentication required.", 401) };
  }
  return { session, error: null };
}

export async function requireAdmin(): Promise<
  { session: SessionUser; error: null } | { session: null; error: NextResponse }
> {
  const { session, error } = await requireSession();
  if (error) return { session: null, error };
  if (session.role !== "ADMIN") {
    return {
      session: null,
      error: jsonError("Admin permissions required.", 403),
    };
  }
  return { session, error: null };
}
