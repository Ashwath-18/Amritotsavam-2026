import {
  listAllRegistrations,
  listEvents,
  listUpdates,
  listUsers,
} from "@/lib/db";
import { jsonError, jsonOk, requireAdmin } from "@/lib/api-helpers";

export async function GET() {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const [users, events, registrations, updates] = await Promise.all([
      listUsers(),
      listEvents(),
      listAllRegistrations(),
      listUpdates(),
    ]);

    return jsonOk({
      stats: {
        totalUsers: users.length,
        totalStudents: users.filter((u) => u.role === "STUDENT").length,
        totalEvents: events.length,
        openEvents: events.filter((e) => e.status === "OPEN").length,
        upcomingEvents: events.filter((e) => e.status === "UPCOMING").length,
        ongoingEvents: events.filter((e) => e.status === "ONGOING").length,
        completedEvents: events.filter((e) => e.status === "COMPLETED").length,
        totalRegistrations: registrations.length,
        totalUpdates: updates.length,
      },
      events,
      recentRegistrations: registrations.slice(0, 10),
    });
  } catch (error) {
    console.error("[ADMIN/OVERVIEW]", error);
    return jsonError("Failed to fetch admin overview.", 500);
  }
}
