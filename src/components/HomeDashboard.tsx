"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Pencil,
  Pin,
  Plus,
  Radio,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { FEST_NAME, getUpdateCategoryMeta } from "@/lib/constants";
import type { FestEventWithMeta, LiveUpdate, SafeUser } from "@/lib/types";
import UpdateFormModal from "./UpdateFormModal";

interface HomeDashboardProps {
  user: SafeUser;
}

export default function HomeDashboard({ user }: HomeDashboardProps) {
  const isAdmin = user.role === "ADMIN";
  const [events, setEvents] = useState<FestEventWithMeta[]>([]);
  const [updates, setUpdates] = useState<LiveUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState<LiveUpdate | null>(null);
  const [showUpdateForm, setShowUpdateForm] = useState(false);

  const loadData = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    try {
      const [evRes, upRes] = await Promise.all([
        fetch("/api/events", { cache: "no-store" }),
        fetch("/api/updates", { cache: "no-store" }),
      ]);
      const [evJson, upJson] = await Promise.all([evRes.json(), upRes.json()]);
      if (evJson.success) setEvents(evJson.data || []);
      if (upJson.success) setUpdates(upJson.data || []);
    } catch {
      if (!silent) toast.error("Failed to load live dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
    const interval = setInterval(() => loadData(true), 25000);
    return () => clearInterval(interval);
  }, [loadData]);

  const upcomingEvents = useMemo(
    () => events.filter((e) => e.status === "OPEN" || e.status === "UPCOMING"),
    [events]
  );
  const ongoingEvents = useMemo(
    () => events.filter((e) => e.status === "ONGOING"),
    [events]
  );
  const completedEvents = useMemo(
    () => events.filter((e) => e.status === "COMPLETED"),
    [events]
  );
  const myRegisteredCount = useMemo(
    () => events.filter((e) => e.isRegistered).length,
    [events]
  );

  const handleDeleteUpdate = async (id: string) => {
    if (!confirm("Delete this live update?")) return;
    const res = await fetch(`/api/updates/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok && data.success) {
      toast.success("Update removed.");
      loadData(true);
    } else {
      toast.error(data.message || "Could not delete update.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-brand-800 via-brand-700 to-rose-600 text-white p-5 sm:p-8 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              {FEST_NAME} • Live Cultural Hub
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome, {user.rollNumber}!
            </h1>
            <p className="text-sm text-rose-100 mt-1.5 max-w-2xl">
              {isAdmin
                ? "Manage cultural events, broadcast live updates across campus, monitor registrations, and export per-event Excel reports."
                : "Stay updated with live announcements, explore upcoming and completed cultural programs, and register in one click."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/events"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-brand-800 text-xs sm:text-sm font-bold shadow-sm hover:bg-rose-50 transition"
            >
              Browse All Events
              <ArrowRight className="w-4 h-4" />
            </Link>
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setEditingUpdate(null);
                  setShowUpdateForm(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-semibold transition"
              >
                <Plus className="w-4 h-4" />
                Post Live Update
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Summary Metric Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Upcoming &amp; Open</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {upcomingEvents.length}
          </p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">
            Accepting / scheduled
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Ongoing Now</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {ongoingEvents.length}
          </p>
          <p className="text-[11px] text-amber-600 font-medium mt-1">
            Happening on campus
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Completed Events</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {completedEvents.length}
          </p>
          <p className="text-[11px] text-slate-500 font-medium mt-1">
            Check Results tab
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm">
          <p className="text-xs font-medium text-slate-500">
            {isAdmin ? "Total Registrations" : "My Registered Events"}
          </p>
          <p className="text-2xl font-bold text-brand-700 mt-1">
            {isAdmin
              ? events.reduce((sum, ev) => sum + ev.registrationCount, 0)
              : myRegisteredCount}
          </p>
          <p className="text-[11px] text-brand-600 font-medium mt-1">
            {isAdmin ? "Across all events" : "View in Profile"}
          </p>
        </div>
      </section>

      {/* Expanded Full-Width Live Updates & News Box */}
      <div className="space-y-4">
        <div className="bg-white p-5 sm:p-7 rounded-3xl border border-slate-200/90 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                <Radio className="w-5 h-5 text-rose-600 animate-pulse" />
                Live Updates &amp; News
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Real-time schedule notices, highlights &amp; announcements
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => loadData(true)}
                title="Refresh live updates"
                className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
                />
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingUpdate(null);
                    setShowUpdateForm(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-700 text-white text-xs sm:text-sm font-semibold hover:bg-brand-800"
                >
                  <Plus className="w-4 h-4" /> Post Update
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Loading live updates...
            </div>
          ) : updates.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <BellRing className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              No live updates posted yet.
            </div>
          ) : (
            <div className="space-y-4 min-h-[360px] xl:max-h-[780px] xl:overflow-y-auto xl:pr-2">
              {updates.map((upd) => {
                const catMeta = getUpdateCategoryMeta(upd.category);
                return (
                  <div
                    key={upd.id}
                    className={`p-5 sm:p-6 rounded-2xl border transition ${
                      upd.isPinned
                        ? "bg-brand-50/40 border-brand-200"
                        : "bg-slate-50/70 border-slate-200/80"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${catMeta.badgeClass}`}
                        >
                          {upd.category}
                        </span>
                        {upd.isPinned && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
                            <Pin className="w-3 h-3" /> Pinned
                          </span>
                        )}
                      </div>
                      {isAdmin && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingUpdate(upd);
                              setShowUpdateForm(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-brand-700 rounded-lg hover:bg-white"
                            title="Edit update"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteUpdate(upd.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-white"
                            title="Delete update"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      {upd.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed whitespace-pre-line">
                      {upd.content}
                    </p>

                    {upd.imageUrl && (
                      <img
                        src={upd.imageUrl}
                        alt={upd.title}
                        className="mt-3.5 w-full max-h-80 object-cover rounded-xl border border-slate-200"
                      />
                    )}

                    <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                      <span>By {upd.authorName}</span>
                      <span>
                        {new Date(upd.createdAt).toLocaleString("en-IN", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {!isAdmin && (
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 flex-shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-slate-900">
                  Your Registered Events
                </p>
                <p className="text-[11px] sm:text-xs text-slate-500">
                  View your {myRegisteredCount} registered event(s) in Profile
                </p>
              </div>
            </div>
            <Link
              href="/profile"
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap"
            >
              Open Profile
            </Link>
          </div>
        )}
      </div>

      {/* Admin Live Update Modal */}
      {isAdmin && (
        <UpdateFormModal
          isOpen={showUpdateForm}
          events={events}
          initialUpdate={editingUpdate}
          onClose={() => {
            setShowUpdateForm(false);
            setEditingUpdate(null);
          }}
          onPublished={() => loadData(true)}
        />
      )}
    </div>
  );
}
