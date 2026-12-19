import { deleteLiveUpdate, updateLiveUpdate } from "@/lib/db";
import { jsonError, jsonOk, requireAdmin } from "@/lib/api-helpers";
import { sanitizeImageUrl, sanitizeText } from "@/lib/validators";
import type { UpdateCategory } from "@/lib/types";

const VALID_CATEGORIES: UpdateCategory[] = [
  "Announcement",
  "Upcoming",
  "Completed",
  "Schedule Change",
  "Results",
  "News",
];

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const body = await request.json();

    const patch: Record<string, unknown> = {};
    if (body.title !== undefined) patch.title = sanitizeText(body.title, 200);
    if (body.content !== undefined) patch.content = sanitizeText(body.content, 3000);
    if (body.category !== undefined && VALID_CATEGORIES.includes(body.category)) {
      patch.category = body.category;
    }
    if (body.eventId !== undefined) {
      patch.eventId = sanitizeText(body.eventId, 100) || null;
    }
    if (body.isPinned !== undefined) patch.isPinned = Boolean(body.isPinned);
    if (body.imageUrl !== undefined) patch.imageUrl = sanitizeImageUrl(body.imageUrl, "");

    const updated = await updateLiveUpdate(id, patch);
    if (!updated) return jsonError("Live update not found.", 404);
    return jsonOk(updated, "Live update modified");
  } catch (error) {
    console.error("[UPDATES/PUT]", error);
    return jsonError("Failed to update live update.", 500);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const deleted = await deleteLiveUpdate(id);
    if (!deleted) return jsonError("Live update not found.", 404);
    return jsonOk(null, "Live update deleted");
  } catch (error) {
    console.error("[UPDATES/DELETE]", error);
    return jsonError("Failed to delete live update.", 500);
  }
}
