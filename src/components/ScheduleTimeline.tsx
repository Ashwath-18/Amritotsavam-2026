"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { CalendarDays, Clock, MapPin, User, Users } from "lucide-react";
import { getEventStatusMeta } from "@/lib/constants";
import type { FestEventWithMeta, SafeUser } from "@/lib/types";
import EventDetailModal from "./EventDetailModal";
import EventFormModal from "./EventFormModal";

interface ScheduleTimelineProps {
  user: SafeUser;
}

export default function ScheduleTimeline({ user }: ScheduleTimelineProps) {
  const isAdmin = user.role === "ADMIN";
  const [events, setEvents] = useState<FestEventWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [venueFilter, setVenueFilter] = useState("ALL");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] = useState<FestEventWithMeta | null>(null);
  const [showForm, setShowForm] = useState(false);

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) || null,
    [events, selectedEventId]
  );

  const loadEvents = useCallback(async () => {
    try {
      const res = await fetch("/api/events", { cache: "no-store" });
      const json = await res.json();
      if (json.success) setEvents(json.data || []);
    } catch {
      toast.error("Failed to load schedule.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const venues = useMemo(() => {
    return Array.from(new Set(events.map((e) => e.venue).filter(Boolean))).sort();
  }, [events]);

  const groupedByDate = useMemo(() => {
    const filtered =
      venueFilter === "ALL"
        ? events
        : events.filter((e) => e.venue === venueFilter);
    const map = new Map<string, FestEventWithMeta[]>();
    for (const ev of filtered) {
      const list = map.get(ev.eventDate) || [];
      list.push(ev);
      map.set(ev.eventDate, list);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, list]) => ({
        date,
        events: list.sort((a, b) => a.eventTime.localeCompare(b.eventTime)),
      }));
  }, [events, venueFilter]);

  const formatDateHeading = (isoDate: string) => {
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Schedule &amp; Venues
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Day-by-day lineup across Amrita campus stages — click any slot to open event details
          </p>
        </div>

        <select
          value={venueFilter}
          onChange={(e) => setVenueFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-medium text-slate-700 shadow-sm w-full sm:w-fit"
        >
          <option value="ALL">All Campus Venues</option>
          {venues.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500 bg-white rounded-3xl border border-slate-200/90">
          Loading fest schedule...
        </div>
      ) : groupedByDate.length === 0 ? (
        <div className="py-16 text-center text-sm text-slate-500 bg-white rounded-3xl border border-slate-200/90">
          <CalendarDays className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          No events scheduled for this venue filter.
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByDate.map(({ date, events: dayEvents }) => (
            <section
              key={date}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-brand-700" />
                  {formatDateHeading(date)}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-700">
                  {dayEvents.length} {dayEvents.length === 1 ? "Event" : "Events"}
                </span>
              </div>

              <div className="space-y-3">
                {dayEvents.map((ev) => {
                  const statusMeta = getEventStatusMeta(ev.status);
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedEventId(ev.id)}
                      className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl border border-slate-200/80 hover:border-brand-200 hover:bg-brand-50/20 transition"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-24 flex-shrink-0 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-center">
                          <Clock className="w-3.5 h-3.5 text-brand-600 mx-auto mb-0.5" />
                          <p className="text-xs font-bold text-slate-800 whitespace-nowrap">
                            {ev.eventTime}
                          </p>
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-[11px] font-semibold text-brand-700">
                              {ev.category}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusMeta.badgeClass}`}
                            >
                              {statusMeta.label}
                            </span>
                            {ev.isRegistered && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-600 text-white">
                                Registered
                              </span>
                            )}
                          </div>
                          <h3 className="text-sm font-bold text-slate-900 truncate">
                            {ev.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-3">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" /> {ev.venue}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              {ev.isGroup ? (
                                <Users className="w-3.5 h-3.5" />
                              ) : (
                                <User className="w-3.5 h-3.5" />
                              )}
                              {ev.isGroup
                                ? `Team (${ev.minTeamSize}–${ev.maxTeamSize})`
                                : "Solo"}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="text-xs font-semibold text-brand-700 whitespace-nowrap sm:text-right">
                        {ev.registrationCount}/{ev.maxParticipants} filled →
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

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
