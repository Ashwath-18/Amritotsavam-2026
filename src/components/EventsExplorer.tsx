"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  FileSpreadsheet,
  Filter,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { EVENT_CATEGORIES } from "@/lib/constants";
import type { EventStatus, FestEventWithMeta, SafeUser } from "@/lib/types";
import EventCard from "./EventCard";
import EventDetailModal from "./EventDetailModal";
import EventFormModal from "./EventFormModal";

interface EventsExplorerProps {
  user: SafeUser;
}

export default function EventsExplorer({ user }: EventsExplorerProps) {
  const isAdmin = user.role === "ADMIN";
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [events, setEvents] = useState<FestEventWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"ALL" | EventStatus>("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "SOLO" | "GROUP">("ALL");
  const [search, setSearch] = useState(initialQuery);

  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] = useState<FestEventWithMeta | null>(
    null
  );
  const [showForm, setShowForm] = useState(false);

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) || null,
    [events, selectedEventId]
  );

  useEffect(() => {
    setSearch(initialQuery);
  }, [initialQuery]);

  const loadEvents = useCallback(async () => {
    try {
      const res = await fetch("/api/events", { cache: "no-store" });
      const json = await res.json();
      if (json.success) {
        setEvents(json.data || []);
      } else {
        toast.error(json.message || "Failed to load events.");
      }
    } catch {
      toast.error("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleDelete = async (ev: FestEventWithMeta) => {
    if (
      !confirm(
        `Are you sure you want to delete "${ev.title}"? All registrations for this event will be deleted.`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/events/${ev.id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok && data.success) {
      toast.success("Event deleted.");
      loadEvents();
    } else {
      toast.error(data.message || "Could not delete event.");
    }
  };

  const counts = useMemo(() => {
    return {
      ALL: events.length,
      OPEN: events.filter((e) => e.status === "OPEN").length,
      UPCOMING: events.filter((e) => e.status === "UPCOMING").length,
      ONGOING: events.filter((e) => e.status === "ONGOING").length,
      COMPLETED: events.filter((e) => e.status === "COMPLETED").length,
      CLOSED: events.filter((e) => e.status === "CLOSED").length,
    };
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (statusFilter !== "ALL" && ev.status !== statusFilter) return false;
      if (categoryFilter !== "ALL" && ev.category !== categoryFilter)
        return false;
      if (typeFilter === "SOLO" && ev.isGroup) return false;
      if (typeFilter === "GROUP" && !ev.isGroup) return false;
      if (q) {
        const hay =
          `${ev.title} ${ev.category} ${ev.venue} ${ev.description} ${ev.organizerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [events, statusFilter, categoryFilter, typeFilter, search]);

  const tabs: { key: "ALL" | EventStatus; label: string; count: number }[] = [
    { key: "ALL", label: "All Events", count: counts.ALL },
    { key: "OPEN", label: "Open", count: counts.OPEN },
    { key: "UPCOMING", label: "Upcoming", count: counts.UPCOMING },
    { key: "ONGOING", label: "Ongoing", count: counts.ONGOING },
    { key: "COMPLETED", label: "Completed", count: counts.COMPLETED },
    ...(isAdmin
      ? [{ key: "CLOSED" as const, label: "Closed", count: counts.CLOSED }]
      : []),
  ];

  return (
    <div className="space-y-5">
      {/* Page Header (matching reference screenshot) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isAdmin ? "View & Manage Events" : "Cultural Events & Programs"}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {isAdmin
              ? "Click any event box to inspect, edit status, or export registrations to Excel"
              : "Click any event box to view full rules and register solo or with your team"}
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/api/admin/export-all"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 shadow-sm transition"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              Export All (.xlsx)
            </a>
            <button
              type="button"
              onClick={() => {
                setEditingEvent(null);
                setShowForm(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs sm:text-sm font-semibold shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              Create Event
            </button>
          </div>
        )}
      </div>

      {/* Main White Filter + Grid Card (matching reference screenshot) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-4 sm:p-6 space-y-5">
        {/* Status Tabs with Counts (underline style matching reference) */}
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar border-b border-slate-200/80 -mx-1 px-1">
          {tabs.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`relative inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 -mb-px transition ${
                  active
                    ? "border-brand-600 text-brand-700"
                    : "border-transparent text-slate-500 hover:text-slate-900"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold ${
                    active
                      ? "bg-brand-50 text-brand-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search + Category + Participation Type Filters */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events by name, category, venue, or coordinator..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-1 min-w-[140px] sm:flex-none inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full bg-transparent font-medium text-slate-700 focus:outline-none"
              >
                <option value="ALL">All Categories</option>
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={typeFilter}
              onChange={(e) =>
                setTypeFilter(e.target.value as "ALL" | "SOLO" | "GROUP")
              }
              className="flex-1 min-w-[120px] sm:flex-none px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 focus:outline-none"
            >
              <option value="ALL">Solo &amp; Team</option>
              <option value="SOLO">Solo Only</option>
              <option value="GROUP">Team Only</option>
            </select>
          </div>
        </div>

        {/* 4-Column Event Box Grid */}
        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">
            Loading Amritotsavam events...
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="py-16 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <Sparkles className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">
              No events match your current filters
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("ALL");
                setCategoryFilter("ALL");
                setTypeFilter("ALL");
                setSearch("");
              }}
              className="mt-3 text-xs font-semibold text-brand-700 hover:underline"
            >
              Reset all filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
            {filteredEvents.map((ev) => (
              <EventCard
                key={ev.id}
                event={ev}
                isAdmin={isAdmin}
                onOpen={(ev) => setSelectedEventId(ev.id)}
                onEdit={(item) => {
                  setEditingEvent(item);
                  setShowForm(true);
                }}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {/* Pop-up Event Box (Details & Registration) */}
      <EventDetailModal
        event={selectedEvent}
        user={user}
        onClose={() => setSelectedEventId(null)}
        onChanged={loadEvents}
        onEditEvent={(ev) => {
          setEditingEvent(ev);
          setShowForm(true);
        }}
      />

      {/* Admin Create / Edit Modal */}
      {isAdmin && (
        <EventFormModal
          isOpen={showForm}
          initialEvent={editingEvent}
          onClose={() => {
            setShowForm(false);
            setEditingEvent(null);
          }}
          onSaved={loadEvents}
        />
      )}
    </div>
  );
}
