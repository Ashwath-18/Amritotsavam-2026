import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { findUserById } from "@/lib/db";
import HomeDashboard from "@/components/HomeDashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  const user = await findUserById(session.userId);
  if (!user) redirect("/login");

  return <HomeDashboard user={user} />;
}
