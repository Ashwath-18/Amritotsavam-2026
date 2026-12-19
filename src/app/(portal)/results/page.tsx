"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Award, Medal, Plus, Trash2, Trophy } from "lucide-react";
import { DEPARTMENTS, RESULT_POSITIONS } from "@/lib/constants";
import type { EventResult, FestEventWithMeta, SafeUser } from "@/lib/types";

export default function ResultsPage() {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [results, setResults] = useState<EventResult[]>([]);
  const [leaderboard, setLeaderboard] = useState<
    { department: string; totalPoints: number }[]
  >([]);
  const [events, setEvents] = useState<FestEventWithMeta[]>([]);
  const [loading, setLoading] = useState(true);

  const [eventId, setEventId] = useState("");
  const [department, setDepartment] = useState(DEPARTMENTS[1]);
  const [position, setPosition] = useState(RESULT_POSITIONS[0].label);
  const [points, setPoints] = useState(RESULT_POSITIONS[0].defaultPoints);
  const [winnerName, setWinnerName] = useState("");
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [meRes, resRes, evRes] = await Promise.all([
        fetch("/api/auth/me", { cache: "no-store" }),
        fetch("/api/results", { cache: "no-store" }),
        fetch("/api/events", { cache: "no-store" }),
      ]);
      const [meJson, resJson, evJson] = await Promise.all([
        meRes.json(),
        resRes.json(),
        evRes.json(),
      ]);
      if (meJson.success) setUser(meJson.data);
      if (resJson.success) {
        setResults(resJson.data.results || []);
        setLeaderboard(resJson.data.leaderboard || []);
      }
      if (evJson.success) {
        const list = (evJson.data || []) as FestEventWithMeta[];
        setEvents(list);
        if (list.length > 0 && !eventId) setEventId(list[0].id);
      }
    } catch {
      toast.error("Failed to load results.");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isAdmin = user?.role === "ADMIN";

  const handleAddResult = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/results", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          department,
          position,
          winnerName,
          points,
          remarks,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Could not publish result.");
        return;
      }
      toast.success("Result published!");
      setWinnerName("");
      setRemarks("");
      loadData();
    } catch {
      toast.error("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this result entry?")) return;
    const res = await fetch(`/api/results/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (res.ok && json.success) {
      toast.success("Result removed.");
      loadData();
    } else {
      toast.error(json.message || "Delete failed.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Results &amp; Department Leaderboard
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Live cultural championship standings and event winners
        </p>
      </div>

      {/* Admin Add Result Form */}
      {isAdmin && (
        <form
          onSubmit={handleAddResult}
          className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-4"
        >
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-brand-700" />
            Publish Event Winner &amp; Points
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
            <select
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="lg:col-span-2 px-3 py-2 border border-slate-300 rounded-xl bg-white"
              required
              disabled={events.length === 0}
            >
              {events.length === 0 ? (
                <option value="">No events available</option>
              ) : (
                events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))
              )}
            </select>

            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-xl bg-white"
            >
              {DEPARTMENTS.filter((d) => d !== "Cultural Committee").map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={position}
              onChange={(e) => {
                const pos = RESULT_POSITIONS.find(
                  (p) => p.label === e.target.value
                );
                setPosition(e.target.value);
                if (pos) setPoints(pos.defaultPoints);
              }}
              className="px-3 py-2 border border-slate-300 rounded-xl bg-white"
            >
              {RESULT_POSITIONS.map((p) => (
                <option key={p.label} value={p.label}>
                  {p.label}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={winnerName}
              onChange={(e) => setWinnerName(e.target.value)}
              placeholder="Winner / Team Name *"
              className="px-3 py-2 border border-slate-300 rounded-xl"
              required
            />

            <div className="flex gap-2">
              <input
                type="number"
                value={points}
                onChange={(e) => setPoints(Number(e.target.value || 0))}
                placeholder="Pts"
                className="w-20 px-3 py-2 border border-slate-300 rounded-xl"
                required
              />
              <button
                type="submit"
                disabled={submitting || events.length === 0}
                className="flex-1 px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white font-semibold disabled:opacity-50"
              >
                {submitting ? "..." : "Publish"}
              </button>
            </div>

            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Remarks (optional, e.g., Best Choreography)"
              className="sm:col-span-2 lg:col-span-6 px-3 py-2 border border-slate-300 rounded-xl"
            />
          </div>
        </form>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading results...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Department Standings */}
          <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
              <Trophy className="w-4 h-4 text-amber-500" />
              Department Standings
            </h2>
            {leaderboard.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                No points awarded yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {leaderboard.map((row, idx) => (
                  <div
                    key={row.department}
                    className={`flex items-center justify-between p-3.5 rounded-xl border ${
                      idx === 0
                        ? "bg-amber-50/70 border-amber-200"
                        : "bg-slate-50 border-slate-200/70"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                          idx === 0
                            ? "bg-amber-500 text-white"
                            : idx === 1
                              ? "bg-slate-400 text-white"
                              : idx === 2
                                ? "bg-amber-700 text-white"
                                : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {row.department}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-brand-700">
                      {row.totalPoints} pts
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Event Results */}
          <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
              <Medal className="w-4 h-4 text-brand-700" />
              Event Winners
            </h2>
            {results.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                Winners will appear here as events conclude.
              </p>
            ) : (
              <div className="space-y-3">
                {results.map((r) => (
                  <div
                    key={r.id}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200">
                          <Award className="w-3 h-3" /> {r.position}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {r.department} • +{r.points} pts
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-900">
                        {r.winnerName}
                      </p>
                      <p className="text-xs text-slate-600">
                        Event: {r.eventTitle}
                        {r.remarks ? ` — ${r.remarks}` : ""}
                      </p>
                    </div>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDelete(r.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
