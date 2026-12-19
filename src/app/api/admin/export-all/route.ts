import { NextResponse } from "next/server";
import { listAllRegistrations, listEvents } from "@/lib/db";
import { buildAllEventsWorkbook } from "@/lib/excel";
import { jsonError, requireAdmin } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const [events, registrations] = await Promise.all([
      listEvents(),
      listAllRegistrations(),
    ]);

    const buffer = await buildAllEventsWorkbook(events, registrations);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="amritotsavam_all_registrations.xlsx"`,
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("[ADMIN/EXPORT-ALL]", error);
    return jsonError("Failed to generate master Excel export.", 500);
  }
}
