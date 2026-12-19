import { listUsers, updateUser } from "@/lib/db";
import { jsonError, jsonOk, requireAdmin } from "@/lib/api-helpers";
import type { UserRole, UserStatus } from "@/lib/types";

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const users = await listUsers();
    return jsonOk(users);
  } catch (error) {
    console.error("[ADMIN/USERS/GET]", error);
    return jsonError("Failed to load users.", 500);
  }
}

export async function PUT(request: Request) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const userId = typeof body.userId === "string" ? body.userId : "";
    const role = body.role as UserRole | undefined;
    const status = body.status as UserStatus | undefined;

    if (!userId) {
      return jsonError("User ID is required.", 400);
    }

    if (userId === session.userId && (role === "STUDENT" || status === "BLOCKED")) {
      return jsonError("You cannot demote or block your own active admin account.", 400);
    }

    const patch: { role?: UserRole; status?: UserStatus } = {};
    if (role === "ADMIN" || role === "STUDENT") patch.role = role;
    if (status === "ACTIVE" || status === "BLOCKED") patch.status = status;

    const updated = await updateUser(userId, patch);
    if (!updated) return jsonError("User not found.", 404);
    return jsonOk(updated, "User updated successfully");
  } catch (error) {
    console.error("[ADMIN/USERS/PUT]", error);
    return jsonError("Failed to update user.", 500);
  }
}
