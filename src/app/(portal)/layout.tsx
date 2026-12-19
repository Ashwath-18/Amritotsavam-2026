import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { findUserById } from "@/lib/db";
import AppShell from "@/components/AppShell";

export const dynamic = "force-dynamic";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionUser();
  if (!session) {
    redirect("/login");
  }

  const user = await findUserById(session.userId);
  if (!user || user.status === "BLOCKED") {
    redirect("/login");
  }

  return <AppShell user={user}>{children}</AppShell>;
}
