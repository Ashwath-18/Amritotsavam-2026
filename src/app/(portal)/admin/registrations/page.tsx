"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { ChevronDown, ChevronUp, Download, FileSpreadsheet, Search, Trash2, Users } from "lucide-react";
import type { FestEventWithMeta, RegistrationDetail } from "@/lib/types";

function RegistrationsContent() {
  const searchParams = useSearchParams();
  const initialEventId = searchParams.get("eventId") || "ALL";

  const [events, setEvents] = useState<FestEventWithMeta[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationDetail[]>([]);
  const [selectedEventId, setSelectedEventId] = useState(initialEventId);
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [evRes, regRes] = await Promise.all([
        fetch("/api/events", { cache: "no-store" }),
        fetch("/api/admin/registrations", { cache: "no-store" }),
      ]);
      const [evJson, regJson] = await Promise.all([evRes.json(), regRes.json()]);
      if (evJson.success) setEvents(evJson.data || []);
      if (regJson.success) setRegistrations(regJson.data || []);
    } catch {
      toast.error("Failed to fetch registrations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations.filter((r) => {
      if (selectedEventId !== "ALL" && r.eventId !== selectedEventId)
        return false;
      if (q) {
        const hay =
          `${r.eventTitle} ${r.studentName} ${r.studentEmail} ${r.studentRollNumber} ${r.studentDepartment} ${r.teamName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [registrations, selectedEventId, search]);

  const handleDeleteRegistration = async (reg: RegistrationDetail) => {
    if (
      !confirm(
        `Remove registration for ${reg.studentName} in "${reg.eventTitle}"? This frees up their slot.`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/registrations/${reg.id}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast.success("Registration removed.");
      loadData();
    } else {
      toast.error(json.message || "Could not remove registration.");
    }
  };

  const exportUrl =
    selectedEventId === "ALL"
      ? "/api/admin/export-all"
      : `/api/events/${selectedEventId}/export`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Registrations &amp; Excel Reports
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Inspect confirmed participants and download clean Excel (.xlsx) sheets per event
          </p>
        </div>

        <a
          href={exportUrl}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm"
        >
          <FileSpreadsheet className="w-4 h-4" />
          {selectedEventId === "ALL"
            ? "Download Master Excel (.xlsx)"
            : "Download Selected Event Excel"}
        </a>
      </div>

      {/* Quick Per-Event Export Chips */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-3">
        <p className="text-xs font-bold text-slate-700 uppercase tracking-wide">
          Quick Per-Event Excel Downloads
        </p>
        <div className="flex flex-wrap gap-2">
          {events.map((ev) => (
            <a
              key={ev.id}
              href={`/api/events/${ev.id}/export`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 text-xs font-medium text-slate-700 hover:text-emerald-800 transition"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              <span>{ev.title}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-white text-[10px] font-bold border border-slate-200">
                {ev.registrationCount}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Filter & Registrations Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name, roll number, email, team..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 font-medium"
          >
            <option value="ALL">All Events ({registrations.length})</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title} ({ev.registrationCount})
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Loading registrations...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            No registrations match your filter.
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden space-y-3">
              {filtered.map((reg) => {
                const isExpanded = expandedId === reg.id;
                const hasMembers = reg.members.length > 0;
                return (
                  <div
                    key={reg.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-2.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-brand-700 truncate">
                          {reg.eventTitle}
                        </p>
                        <p className="text-sm font-bold text-slate-900">
                          {reg.studentName}
                        </p>
                        <p className="text-slate-500 break-all">{reg.studentEmail}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteRegistration(reg)}
                        title="Remove registration"
                        className="p-2 rounded-xl border border-slate-200 bg-white text-rose-600 hover:bg-rose-50 flex-shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/70 text-[11px]">
                      <div>
                        <span className="text-slate-400">Roll No:</span>{" "}
                        <span className="font-semibold text-slate-700">
                          {reg.studentRollNumber}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Phone:</span>{" "}
                        <span className="font-semibold text-slate-700">
                          {reg.studentPhone}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Dept:</span>{" "}
                        <span className="text-slate-700">{reg.studentDepartment}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Date:</span>{" "}
                        <span className="text-slate-700">
                          {new Date(reg.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="font-mono text-[10px] text-slate-400">
                        {reg.id.slice(0, 12)}
                      </span>
                      {reg.teamName ? (
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : reg.id)}
                          className="inline-flex items-center gap-1 font-semibold text-brand-700"
                        >
                          Team: {reg.teamName} ({reg.totalMembers})
                          {hasMembers &&
                            (isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ))}
                        </button>
                      ) : (
                        <span className="text-slate-500 font-medium">Solo</span>
                      )}
                    </div>

                    {isExpanded && hasMembers && (
                      <div className="pt-2 border-t border-slate-200/70 space-y-1.5">
                        {reg.members.map((m, idx) => (
                          <div
                            key={idx}
                            className="p-2 rounded-xl bg-white border border-slate-200 text-[11px]"
                          >
                            <p className="font-semibold text-slate-900">
                              {m.name}{" "}
                              <span className="text-slate-400 font-normal">
                                ({m.role || "Member"})
                              </span>
                            </p>
                            <p className="text-slate-600">
                              {m.rollNumber || "-"}
                              {m.phoneNumber ? ` • ${m.phoneNumber}` : ""}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-3">Reg ID</th>
                    <th className="py-3 px-3">Event</th>
                    <th className="py-3 px-3">Student / Lead</th>
                    <th className="py-3 px-3">Roll No.</th>
                    <th className="py-3 px-3">Dept &amp; Year</th>
                    <th className="py-3 px-3">Contact</th>
                    <th className="py-3 px-3">Team</th>
                    <th className="py-3 px-3">Registered</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((reg) => {
                    const isExpanded = expandedId === reg.id;
                    const hasMembers = reg.members.length > 0;
                    return (
                      <React.Fragment key={reg.id}>
                        <tr className="hover:bg-slate-50/70">
                          <td className="py-3 px-3 font-mono text-slate-600">
                            {reg.id.slice(0, 12)}
                          </td>
                          <td className="py-3 px-3 font-semibold text-slate-900">
                            {reg.eventTitle}
                          </td>
                          <td className="py-3 px-3">
                            <p className="font-semibold text-slate-900">
                              {reg.studentName}
                            </p>
                            <p className="text-slate-500">{reg.studentEmail}</p>
                          </td>
                          <td className="py-3 px-3 font-medium text-slate-700">
                            {reg.studentRollNumber}
                          </td>
                          <td className="py-3 px-3 text-slate-600">
                            {reg.studentDepartment} • {reg.studentAcademicYear}
                          </td>
                          <td className="py-3 px-3 text-slate-600">
                            {reg.studentPhone}
                          </td>
                          <td className="py-3 px-3">
                            {reg.teamName ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedId(isExpanded ? null : reg.id)
                                }
                                className="inline-flex items-center gap-1 text-left"
                              >
                                <span className="font-semibold text-brand-700">
                                  {reg.teamName}
                                </span>{" "}
                                <span className="text-slate-500">
                                  ({reg.totalMembers})
                                </span>
                                {hasMembers &&
                                  (isExpanded ? (
                                    <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                                  ) : (
                                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                  ))}
                              </button>
                            ) : (
                              <span className="text-slate-400">Solo</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                            {new Date(reg.createdAt).toLocaleDateString("en-IN")}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteRegistration(reg)}
                              title="Remove registration"
                              className="p-1.5 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                        {isExpanded && hasMembers && (
                          <tr className="bg-slate-50/80">
                            <td colSpan={9} className="px-4 py-3">
                              <p className="text-[11px] font-bold text-slate-600 mb-2">
                                Team Roster — {reg.teamName}
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                {reg.members.map((m, idx) => (
                                  <div
                                    key={idx}
                                    className="p-2 rounded-lg bg-white border border-slate-200 text-[11px]"
                                  >
                                    <p className="font-semibold text-slate-900">
                                      {m.name}{" "}
                                      <span className="text-slate-400 font-normal">
                                        ({m.role || "Member"})
                                      </span>
                                    </p>
                                    <p className="text-slate-600">
                                      {m.rollNumber || "-"}
                                      {m.phoneNumber ? ` • ${m.phoneNumber}` : ""}
                                    </p>
                                    {m.email && (
                                      <p className="text-slate-500 truncate">
                                        {m.email}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminRegistrationsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-slate-500">
          Loading registrations...
        </div>
      }
    >
      <RegistrationsContent />
    </Suspense>
  );
}
