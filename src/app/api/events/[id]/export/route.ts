import { NextResponse } from "next/server";
import { getEventById, listRegistrationsByEvent } from "@/lib/db";
import { buildEventRegistrationsWorkbook } from "@/lib/excel";
import { jsonError, requireAdmin } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const { id } = await params;
    const event = await getEventById(id);
    if (!event) return jsonError("Event not found.", 404);

    const registrations = await listRegistrationsByEvent(id);
    const buffer = await buildEventRegistrationsWorkbook(event, registrations);

    const safeSlug =
      event.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "")
        .slice(0, 40) || "event";
    const fileName = `${safeSlug}_registrations.xlsx`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("[EVENTS/EXPORT]", error);
    return jsonError("Failed to generate Excel export.", 500);
  }
}
