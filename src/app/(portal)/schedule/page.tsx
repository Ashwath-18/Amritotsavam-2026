import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { findUserById } from "@/lib/db";
import ScheduleTimeline from "@/components/ScheduleTimeline";

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  const user = await findUserById(session.userId);
  if (!user) redirect("/login");

  return <ScheduleTimeline user={user} />;
}
