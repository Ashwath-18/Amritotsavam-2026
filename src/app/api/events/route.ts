import { createEvent, listEvents } from "@/lib/db";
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

export async function GET() {
  try {
    const { session, error } = await requireSession();
    if (error) return error;

    const events = await listEvents(session.userId);
    return jsonOk(events);
  } catch (error) {
    console.error("[EVENTS/GET]", error);
    return jsonError(
      error instanceof Error ? error.message : "Failed to load events.",
      500
    );
  }
}

export async function POST(request: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const title = sanitizeText(body.title, 180);
    const category = sanitizeText(body.category, 80);
    const description = sanitizeText(body.description, 4000);
    const rules = sanitizeText(body.rules, 4000);
    const venue = sanitizeText(body.venue, 200);
    const eventDate = sanitizeText(body.eventDate, 40);
    const eventTime = sanitizeText(body.eventTime, 60);
    const imageUrl = sanitizeImageUrl(body.imageUrl, "/fallback.jpg");
    const isGroup = Boolean(body.isGroup);
    const minTeamSize = isGroup ? parsePositiveInt(body.minTeamSize, 2) : 1;
    const maxTeamSize = isGroup
      ? Math.max(minTeamSize, parsePositiveInt(body.maxTeamSize, minTeamSize))
      : 1;
    const maxParticipants = parsePositiveInt(body.maxParticipants, 100);
    const status = VALID_STATUSES.includes(body.status) ? body.status : "OPEN";
    const organizerName = sanitizeText(body.organizerName, 120) || "Cultural Committee";
    const organizerPhone = sanitizeText(body.organizerPhone, 20);
    const prizes = sanitizeText(body.prizes, 500);

    if (!title || !category || !description || !venue || !eventDate || !eventTime) {
      return jsonError(
        "Please fill in title, category, description, venue, date, and time.",
        400
      );
    }

    const created = await createEvent({
      title,
      category,
      description,
      rules,
      venue,
      eventDate,
      eventTime,
      imageUrl,
      isGroup,
      minTeamSize,
      maxTeamSize,
      maxParticipants,
      status,
      organizerName,
      organizerPhone,
      prizes,
    });

    return jsonOk(created, "Event created successfully", 201);
  } catch (error) {
    console.error("[EVENTS/POST]", error);
    return jsonError(
      error instanceof Error ? error.message : "Failed to create event.",
      500
    );
  }
}
