"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Hash,
  Mail,
  MapPin,
  Users,
} from "lucide-react";
import type { RegistrationDetail, SafeUser } from "@/lib/types";

export default function ProfilePage() {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [registrations, setRegistrations] = useState<RegistrationDetail[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/profile", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Could not load profile.");
        return;
      }
      setUser(json.data.user as SafeUser);
      setRegistrations(json.data.registrations || []);
    } catch {
      toast.error("Network error.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleCancel = async (reg: RegistrationDetail) => {
    if (!confirm(`Cancel your registration for "${reg.eventTitle}"?`)) return;
    try {
      const res = await fetch(`/api/events/${reg.eventId}/register`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Could not cancel registration.");
        return;
      }
      toast.success("Registration cancelled.");
      loadProfile();
    } catch {
      toast.error("Network error.");
    }
  };

  if (loading || !user) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Loading your profile...
      </div>
    );
  }

  const isStudent = user.role === "STUDENT";
  const rollNumber = (user.email.split("@")[0] || user.rollNumber).toUpperCase();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Minimal Profile Card: ONLY Roll Number (UPPERCASE) and Mail ID */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-5">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Profile</h1>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="p-2.5 rounded-xl bg-brand-50 text-brand-700 flex-shrink-0">
              <Hash className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Roll Number
              </p>
              <p className="text-base font-bold font-mono text-slate-900 break-all">
                {rollNumber}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="p-2.5 rounded-xl bg-brand-50 text-brand-700 flex-shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Email ID
              </p>
              <p className="text-sm sm:text-base font-semibold text-slate-900 break-all">
                {user.email}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Registered Events — Students ONLY */}
      {isStudent && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Registered Events ({registrations.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Events you have registered for in this year&apos;s fest
              </p>
            </div>
            <Link
              href="/events"
              className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold hover:bg-brand-800"
            >
              Browse Events
            </Link>
          </div>

          {registrations.length === 0 ? (
            <div className="py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-600">
                You haven&apos;t registered for any events yet.
              </p>
              <Link
                href="/events"
                className="inline-block mt-3 px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold"
              >
                Explore Events
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {registrations.map((reg) => (
                <div
                  key={reg.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold text-brand-700">
                        {reg.eventCategory}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">
                        {reg.eventTitle}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Confirmed
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {reg.eventDate}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {reg.eventTime}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {reg.venue}
                    </span>
                  </div>

                  {reg.teamName && (
                    <div className="pt-2 border-t border-slate-200/70 text-xs text-slate-700">
                      <p className="font-semibold flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-brand-700" />
                        Team: {reg.teamName} ({reg.totalMembers} members)
                      </p>
                      {reg.members.length > 0 && (
                        <p className="text-slate-500 mt-0.5">
                          {reg.members
                            .map((m) => `${m.name} (${m.rollNumber})`)
                            .join(", ")}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 pt-1">
                    <span className="font-mono">Reg ID: {reg.id}</span>
                    <div className="flex items-center gap-3">
                      {reg.notes && <span>Note: {reg.notes}</span>}
                      {reg.eventStatus === "OPEN" && (
                        <button
                          type="button"
                          onClick={() => handleCancel(reg)}
                          className="font-semibold text-rose-600 hover:underline"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
