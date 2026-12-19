"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import toast from "react-hot-toast";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Hash,
  Mail,
  MapPin,
  Phone,
  Users,
} from "lucide-react";
import { ACADEMIC_YEARS, DEPARTMENTS } from "@/lib/constants";
import type { RegistrationDetail, SafeUser } from "@/lib/types";

export default function ProfilePage() {
  const [user, setUser] = useState<SafeUser | null>(null);
  const [registrations, setRegistrations] = useState<RegistrationDetail[]>([]);
  const [qrUrl, setQrUrl] = useState("");
  const [loading, setLoading] = useState(true);

  const [phoneNumber, setPhoneNumber] = useState("");
  const [department, setDepartment] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [saving, setSaving] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/profile", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Could not load profile.");
        return;
      }
      const profileUser = json.data.user as SafeUser;
      setUser(profileUser);
      setRegistrations(json.data.registrations || []);
      setPhoneNumber(profileUser.phoneNumber);
      setDepartment(profileUser.department);
      setAcademicYear(profileUser.academicYear);

      const qrPayload = JSON.stringify({
        name: profileUser.name,
        email: profileUser.email,
        roll: profileUser.rollNumber,
      });
      const url = await QRCode.toDataURL(qrPayload, { width: 180, margin: 1 });
      setQrUrl(url);
    } catch {
      toast.error("Network error.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber, department, academicYear }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message || "Update failed.");
        return;
      }
      setUser(json.data);
      toast.success("Profile details updated!");
    } catch {
      toast.error("Network error.");
    } finally {
      setSaving(false);
    }
  };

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

  return (
    <div className="space-y-6">
      {/* Header Banner + QR Pass */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-brand-800 via-brand-700 to-rose-600" />
        <div className="px-6 pb-6 -mt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="bg-white p-2 rounded-2xl shadow-md border border-slate-200 w-fit">
              {qrUrl && (
                <img
                  src={qrUrl}
                  alt="Fest Pass QR"
                  className="w-24 h-24 rounded-lg"
                />
              )}
            </div>
            <div className="pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {user.name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200">
                  {user.role}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {user.rollNumber} • {user.department} • {user.academicYear}
              </p>
            </div>
          </div>

          <Link
            href="/events"
            className="px-4 py-2 rounded-xl bg-brand-700 text-white text-xs font-semibold hover:bg-brand-800 w-full sm:w-fit text-center"
          >
            Browse More Events
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Personal Info */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-slate-900">
            Student Details
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <Mail className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-[11px] text-slate-400">Email ID</p>
                <p className="font-medium text-slate-800 break-all">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <Hash className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-[11px] text-slate-400">Roll Number</p>
                <p className="font-medium text-slate-800">{user.rollNumber}</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-3 pt-2 border-t border-slate-100 text-sm">
            <p className="text-xs font-semibold text-slate-700">
              Update Contact Information
            </p>
            <div>
              <label className="text-xs text-slate-500 flex items-center gap-1 mb-1">
                <Phone className="w-3 h-3" /> Phone Number
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 flex items-center gap-1 mb-1">
                <Building2 className="w-3 h-3" /> Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 flex items-center gap-1 mb-1">
                <GraduationCap className="w-3 h-3" /> Academic Year
              </label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
              >
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </form>
        </div>

        {/* Right: Registered Events */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                My Registered Events ({registrations.length})
              </h2>
              <p className="text-xs text-slate-500">
                All cultural events you have enrolled in for this year&apos;s fest
              </p>
            </div>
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
      </div>
    </div>
  );
}
