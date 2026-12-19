import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { findUserById } from "@/lib/db";
import EventsExplorer from "@/components/EventsExplorer";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  const user = await findUserById(session.userId);
  if (!user) redirect("/login");

  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-slate-500">Loading events...</div>}>
      <EventsExplorer user={user} />
    </Suspense>
  );
}
