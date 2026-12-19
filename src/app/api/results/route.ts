import { createResult, listResults } from "@/lib/db";
import { jsonError, jsonOk, requireAdmin, requireSession } from "@/lib/api-helpers";
import { sanitizeText } from "@/lib/validators";

export async function GET() {
  try {
    const { error } = await requireSession();
    if (error) return error;

    const results = await listResults();

    const scoreboardMap = new Map<string, number>();
    for (const r of results) {
      scoreboardMap.set(
        r.department,
        (scoreboardMap.get(r.department) || 0) + Number(r.points || 0)
      );
    }

    const leaderboard = Array.from(scoreboardMap.entries())
      .map(([department, totalPoints]) => ({ department, totalPoints }))
      .sort((a, b) => b.totalPoints - a.totalPoints);

    return jsonOk({ results, leaderboard });
  } catch (error) {
    console.error("[RESULTS/GET]", error);
    return jsonError("Failed to load results.", 500);
  }
}

export async function POST(request: Request) {
  try {
    const { error } = await requireAdmin();
    if (error) return error;

    const body = await request.json();
    const eventId = sanitizeText(body.eventId, 100);
    const department = sanitizeText(body.department, 120);
    const position = sanitizeText(body.position, 60);
    const winnerName = sanitizeText(body.winnerName, 180);
    const points = Number(body.points || 0);
    const remarks = sanitizeText(body.remarks, 300);

    if (!eventId || !department || !position || !winnerName || Number.isNaN(points)) {
      return jsonError(
        "Event, department, position, winner name, and points are required.",
        400
      );
    }

    const created = await createResult({
      eventId,
      department,
      position,
      winnerName,
      points,
      remarks,
    });

    return jsonOk(created, "Result published", 201);
  } catch (error) {
    console.error("[RESULTS/POST]", error);
    return jsonError("Failed to publish result.", 500);
  }
}
