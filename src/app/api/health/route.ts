import { jsonOk } from "@/lib/api-helpers";
import { isSupabaseConfigured } from "@/lib/storage";

export async function GET() {
  return jsonOk(
    {
      status: "ok",
      storage: isSupabaseConfigured() ? "supabase" : "local-dev",
      timestamp: new Date().toISOString(),
    },
    "Amritotsavam 2026 API is healthy"
  );
}
