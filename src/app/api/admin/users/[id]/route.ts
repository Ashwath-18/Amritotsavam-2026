import { deleteUserById } from "@/lib/db";
import { jsonError, jsonOk, requireAdmin } from "@/lib/api-helpers";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    if (!id) return jsonError("User ID is required.", 400);

    if (id === session.userId) {
      return jsonError(
        "You cannot delete your own active admin account.",
        400
      );
    }

    const deleted = await deleteUserById(id);
    if (!deleted) return jsonError("User not found.", 404);
    return jsonOk(null, "User account deleted successfully");
  } catch (error) {
    console.error("[ADMIN/USERS/DELETE]", error);
    return jsonError("Failed to delete user account.", 500);
  }
}
