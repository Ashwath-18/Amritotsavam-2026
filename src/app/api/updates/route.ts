import { createUpdate, listUpdates } from "@/lib/db";
import { jsonError, jsonOk, requireAdmin, requireSession } from "@/lib/api-helpers";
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

export async function GET() {
  try {
    const { error } = await requireSession();
    if (error) return error;

    const updates = await listUpdates();
    return jsonOk(updates);
  } catch (error) {
    console.error("[UPDATES/GET]", error);
    return jsonError("Failed to fetch live updates.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const { session, error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const title = sanitizeText(body.title, 200);
    const content = sanitizeText(body.content, 3000);
    const category = VALID_CATEGORIES.includes(body.category)
      ? body.category
      : "Announcement";
    const eventId = sanitizeText(body.eventId, 100) || null;
    const imageUrl = sanitizeImageUrl(body.imageUrl, "");
    const isPinned = Boolean(body.isPinned);

    if (!title || !content) {
      return jsonError("Title and update details are required.", 400);
    }

    const created = await createUpdate({
      title,
      content,
      category,
      eventId,
      imageUrl,
      authorName: session.name,
      isPinned,
    });

    return jsonOk(created, "Live update published", 201);
  } catch (error) {
    console.error("[UPDATES/POST]", error);
    return jsonError("Failed to publish live update.", 500);
  }
}
