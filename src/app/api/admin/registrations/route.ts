import { listAllRegistrations, listRegistrationsByEvent } from "@/lib/db";
import { jsonError, jsonOk, requireAdmin } from "@/lib/api-helpers";

export async function GET(request: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get("eventId");

    const registrations = eventId
      ? await listRegistrationsByEvent(eventId)
      : await listAllRegistrations();

    return jsonOk(registrations);
  } catch (error) {
    console.error("[ADMIN/REGISTRATIONS]", error);
    return jsonError("Failed to load registrations.", 500);
  }
}
