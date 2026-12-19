import { deleteResult } from "@/lib/db";
import { jsonError, jsonOk, requireAdmin } from "@/lib/api-helpers";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const deleted = await deleteResult(id);
    if (!deleted) return jsonError("Result entry not found.", 404);
    return jsonOk(null, "Result removed");
  } catch (error) {
    console.error("[RESULTS/DELETE]", error);
    return jsonError("Failed to remove result.", 500);
  }
}
