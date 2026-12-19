import { findUserById } from "@/lib/db";
import { jsonError, jsonOk, requireSession } from "@/lib/api-helpers";

export async function GET() {
  const { session, error } = await requireSession();
  if (error) return error;

  const user = await findUserById(session.userId);
  if (!user) {
    return jsonError("User not found.", 404);
  }
  return jsonOk(user);
}
