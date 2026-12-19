import { deleteRegistrationById } from "@/lib/db";
import { jsonError, jsonOk, requireAdmin } from "@/lib/api-helpers";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const removed = await deleteRegistrationById(id);
    if (!removed) return jsonError("Registration not found.", 404);
    return jsonOk(null, "Registration removed successfully");
  } catch (error) {
    console.error("[ADMIN/REGISTRATIONS/DELETE]", error);
    return jsonError("Failed to remove registration.", 500);
  }
}
