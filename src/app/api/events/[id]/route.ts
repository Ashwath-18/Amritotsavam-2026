import { deleteEvent, getEventById, updateEvent } from "@/lib/db";
import { jsonError, jsonOk, requireAdmin, requireSession } from "@/lib/api-helpers";
import { parsePositiveInt, sanitizeImageUrl, sanitizeText } from "@/lib/validators";
import type { EventStatus } from "@/lib/types";

const VALID_STATUSES: EventStatus[] = [
  "OPEN",
  "UPCOMING",
  "ONGOING",
  "COMPLETED",
  "CLOSED",
];

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { session, error } = await requireSession();
    if (error) return error;

    const { id } = await params;
    const event = await getEventById(id, session.userId);
    if (!event) return jsonError("Event not found.", 404);
    return jsonOk(event);
  } catch (error) {
    console.error("[EVENT/GET]", error);
    return jsonError("Failed to fetch event.", 500);
  }
}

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
    if (body.title !== undefined) patch.title = sanitizeText(body.title, 180);
    if (body.category !== undefined) patch.category = sanitizeText(body.category, 80);
    if (body.description !== undefined) patch.description = sanitizeText(body.description, 4000);
    if (body.rules !== undefined) patch.rules = sanitizeText(body.rules, 4000);
    if (body.venue !== undefined) patch.venue = sanitizeText(body.venue, 200);
    if (body.eventDate !== undefined) patch.eventDate = sanitizeText(body.eventDate, 40);
    if (body.eventTime !== undefined) patch.eventTime = sanitizeText(body.eventTime, 60);
    if (body.imageUrl !== undefined) {
      patch.imageUrl = sanitizeImageUrl(body.imageUrl, "/fallback.jpg");
    }
    if (body.isGroup !== undefined) {
      const isGroup = Boolean(body.isGroup);
      patch.isGroup = isGroup;
      if (isGroup) {
        const minSize = parsePositiveInt(body.minTeamSize, 2);
        const maxSize = Math.max(minSize, parsePositiveInt(body.maxTeamSize, minSize));
        patch.minTeamSize = minSize;
        patch.maxTeamSize = maxSize;
      } else {
        patch.minTeamSize = 1;
        patch.maxTeamSize = 1;
      }
    }
    if (body.maxParticipants !== undefined) {
      patch.maxParticipants = parsePositiveInt(body.maxParticipants, 100);
    }
    if (body.status !== undefined && VALID_STATUSES.includes(body.status)) {
      patch.status = body.status;
    }
    if (body.organizerName !== undefined) {
      patch.organizerName = sanitizeText(body.organizerName, 120);
    }
    if (body.organizerPhone !== undefined) {
      patch.organizerPhone = sanitizeText(body.organizerPhone, 20);
    }
    if (body.prizes !== undefined) {
      patch.prizes = sanitizeText(body.prizes, 500);
    }

    const updated = await updateEvent(id, patch);
    if (!updated) return jsonError("Event not found.", 404);
    return jsonOk(updated, "Event updated successfully");
  } catch (error) {
    console.error("[EVENT/PUT]", error);
    return jsonError(
      error instanceof Error ? error.message : "Failed to update event.",
      500
    );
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
    const deleted = await deleteEvent(id);
    if (!deleted) return jsonError("Event not found.", 404);
    return jsonOk(null, "Event deleted successfully");
  } catch (error) {
    console.error("[EVENT/DELETE]", error);
    return jsonError("Failed to delete event.", 500);
  }
}
