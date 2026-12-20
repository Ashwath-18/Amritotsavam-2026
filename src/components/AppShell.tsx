"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  BellRing,
  CalendarDays,
  Clock,
  FileSpreadsheet,
  Home,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Trophy,
  User,
  Users,
  X,
} from "lucide-react";
import { FEST_NAME } from "@/lib/constants";
import type { SafeUser } from "@/lib/types";

interface AppShellProps {
  user: SafeUser;
  children: React.ReactNode;
}

export default function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const isAdmin = user.role === "ADMIN";

  const mainNav = [
    { label: "Home & Live Updates", shortLabel: "Home", href: "/", icon: Home },
    { label: "Events", shortLabel: "Events", href: "/events", icon: CalendarDays },
    { label: "Schedule & Venues", shortLabel: "Schedule", href: "/schedule", icon: Clock },
    { label: "Results & Board", shortLabel: "Results", href: "/results", icon: Trophy },
    { label: "My Profile", shortLabel: "Profile", href: "/profile", icon: User },
  ];

  const adminNav = [
    { label: "Live Updates Studio", href: "/admin/updates", icon: BellRing },
    {
      label: "Registrations & Excel",
      href: "/admin/registrations",
      icon: FileSpreadsheet,
    },
    { label: "Users & Roles", href: "/admin/users", icon: Users },
  ];

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/events?q=${encodeURIComponent(q)}` : "/events");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out");
    router.push("/login");
    router.refresh();
  };

  const NavLinkItem = ({
    href,
    icon: Icon,
    label,
  }: {
    href: string;
    icon: React.ElementType;
    label: string;
  }) => {
    const active =
      href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
      <Link
        href={href}
        onClick={() => setSidebarOpen(false)}
        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
          active
            ? "bg-brand-50 text-brand-700 font-semibold"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`}
      >
        <Icon className={`w-4 h-4 ${active ? "text-brand-700" : "text-slate-400"}`} />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#f7f8fa]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-4 overflow-y-auto">
          {/* Brand */}
          <div className="flex items-center justify-between px-2 py-2 mb-5">
            <Link href="/" className="flex items-center gap-2.5">
              <Image
                src="/logo.png"
                alt="Amritotsavam"
                width={40}
                height={40}
                className="rounded-xl object-cover border border-amber-200/80 shadow-sm"
              />
              <div>
                <p className="text-sm font-bold text-slate-900 leading-tight">
                  {FEST_NAME}
                </p>
                <p className="text-[11px] font-medium text-brand-700">
                  {isAdmin ? "Admin Control" : "Student Portal"}
                </p>
              </div>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Navigation */}
          <div className="space-y-1">
            <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Fest Navigation
            </p>
            {mainNav.map((item) => (
              <NavLinkItem key={item.href} {...item} />
            ))}
          </div>

          {/* Admin Navigation */}
          {isAdmin && (
            <div className="mt-6 pt-5 border-t border-slate-100 space-y-1">
              <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-brand-600" />
                Admin Controls
              </p>
              {adminNav.map((item) => (
                <NavLinkItem key={item.href} {...item} />
              ))}
            </div>
          )}
        </div>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/60">
          <div className="flex items-center gap-3 mb-3 px-1">
            <div className="w-9 h-9 rounded-full bg-brand-700 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
              {user.rollNumber.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold font-mono text-slate-900 truncate">
                {user.rollNumber}
              </p>
              <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-rose-50 hover:text-brand-700 hover:border-brand-200 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (responsive across phone & desktop) */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/95 backdrop-blur border-b border-slate-200/80 px-3 sm:px-6 flex items-center justify-between gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-xl">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 flex-shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleGlobalSearch} className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events or venues..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
              title="Fest Live"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="hidden sm:inline">Fest Live</span>
            </span>
            <span
              className={`hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${
                isAdmin
                  ? "bg-brand-50 text-brand-700 border-brand-200"
                  : "bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              {isAdmin ? "Admin" : "Student"}
            </span>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>

        {/* Sticky Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200/90 pb-safe shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
        >
          <div className="grid grid-cols-5 h-16 px-1">
            {mainNav.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center justify-center gap-0.5 rounded-xl mx-0.5 my-1 text-[10px] font-semibold transition ${
                    active
                      ? "text-brand-700 bg-brand-50/80"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${active ? "text-brand-700" : "text-slate-400"}`}
                  />
                  <span className="truncate max-w-full px-1">{item.shortLabel}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
