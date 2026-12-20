"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Trash2,
  User,
  Users,
  X,
} from "lucide-react";
import {
  ACADEMIC_YEARS,
  DEPARTMENTS,
  EVENT_STATUS_LIST,
  getEventStatusMeta,
} from "@/lib/constants";
import type {
  EventStatus,
  FestEventWithMeta,
  SafeUser,
  TeamMember,
} from "@/lib/types";

interface EventDetailModalProps {
  event: FestEventWithMeta | null;
  user: SafeUser;
  onClose: () => void;
  onChanged: () => void;
  onEditEvent?: (event: FestEventWithMeta) => void;
}

export default function EventDetailModal({
  event,
  user,
  onClose,
  onChanged,
  onEditEvent,
}: EventDetailModalProps) {
  const isAdmin = user.role === "ADMIN";
  const [participantName, setParticipantName] = useState("");
  const [participantRollNumber, setParticipantRollNumber] = useState("");
  const [participantEmail, setParticipantEmail] = useState("");
  const [participantPhone, setParticipantPhone] = useState("");
  const [participantDepartment, setParticipantDepartment] = useState("");
  const [participantAcademicYear, setParticipantAcademicYear] = useState("");
  const [teamName, setTeamName] = useState("");
  const [notes, setNotes] = useState("");
  const [extraMembers, setExtraMembers] = useState<TeamMember[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (!event) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [event, onClose]);

  useEffect(() => {
    if (!event) return;
    // Always reset to blank fields so the student enters required details manually per event
    setParticipantName("");
    setParticipantRollNumber("");
    setParticipantEmail("");
    setParticipantPhone("");
    setParticipantDepartment("");
    setParticipantAcademicYear("");
    setTeamName("");
    setNotes("");
    if (event.isGroup) {
      const additionalCount = Math.max(0, event.minTeamSize - 1);
      setExtraMembers(
        Array.from({ length: additionalCount }, () => ({
          name: "",
          email: "",
          rollNumber: "",
          phoneNumber: "",
          role: "Member",
        }))
      );
    } else {
      setExtraMembers([]);
    }
  }, [event]);

  if (!event) return null;

  const statusMeta = getEventStatusMeta(event.status);
  const isFull = event.registrationCount >= event.maxParticipants;
  const canRegister =
    !isAdmin && !event.isRegistered && event.status === "OPEN" && !isFull;

  const totalTeamCount = 1 + extraMembers.length;

  const addTeamMember = () => {
    if (totalTeamCount >= event.maxTeamSize) {
      toast.error(`Maximum ${event.maxTeamSize} members allowed.`);
      return;
    }
    setExtraMembers((prev) => [
      ...prev,
      { name: "", email: "", rollNumber: "", phoneNumber: "", role: "Member" },
    ]);
  };

  const removeTeamMember = (index: number) => {
    if (totalTeamCount <= event.minTeamSize) return;
    setExtraMembers((prev) => prev.filter((_, i) => i !== index));
  };

  const updateMemberField = (
    index: number,
    field: keyof TeamMember,
    value: string
  ) => {
    setExtraMembers((prev) =>
      prev.map((m, i) => (i === index ? { ...m, [field]: value } : m))
    );
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !participantName.trim() ||
      !participantRollNumber.trim() ||
      !participantEmail.trim() ||
      !participantPhone.trim() ||
      !participantDepartment ||
      !participantAcademicYear
    ) {
      toast.error("Please enter all required participant details.");
      return;
    }

    const compiledMembers: TeamMember[] = event.isGroup
      ? [
          {
            name: participantName.trim(),
            rollNumber: participantRollNumber.trim().toUpperCase(),
            email: participantEmail.trim().toLowerCase(),
            phoneNumber: participantPhone.trim(),
            role: "Team Leader",
          },
          ...extraMembers,
        ]
      : [];

    if (event.isGroup) {
      if (!teamName.trim()) {
        toast.error("Please enter your team name.");
        return;
      }
      for (let i = 0; i < extraMembers.length; i++) {
        if (
          !extraMembers[i].name.trim() ||
          !extraMembers[i].rollNumber.trim()
        ) {
          toast.error(`Please fill Name & Roll Number for member #${i + 2}.`);
          return;
        }
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/events/${event.id}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participantName,
          participantRollNumber,
          participantEmail,
          participantPhone,
          participantDepartment,
          participantAcademicYear,
          teamName,
          members: compiledMembers,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || "Registration failed.");
        return;
      }
      toast.success(data.message || "Registered successfully!");
      onChanged();
      onClose();
    } catch {
      toast.error("Network error while registering.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!confirm(`Cancel your registration for "${event.title}"?`)) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/events/${event.id}/register`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || "Could not cancel registration.");
        return;
      }
      toast.success("Registration cancelled.");
      onChanged();
      onClose();
    } catch {
      toast.error("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (newStatus: EventStatus) => {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/events/${event.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || "Failed to update status.");
        return;
      }
      toast.success(`Event marked as ${newStatus}`);
      onChanged();
    } catch {
      toast.error("Failed to update status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-3xl max-h-[92dvh] overflow-y-auto border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Poster */}
        <div className="relative h-48 sm:h-56 w-full bg-slate-100">
          <img
            src={event.imageUrl || "/fallback.jpg"}
            alt={event.title}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = "/fallback.jpg";
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />

          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/90 text-slate-800 hover:bg-white shadow-md transition"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-sm">
                {event.category}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-white ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold leading-snug">
              {event.title}
            </h2>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Quick Meta Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-200/70 text-xs">
            <div>
              <p className="text-slate-400 flex items-center gap-1 mb-0.5">
                <Calendar className="w-3.5 h-3.5" /> Date
              </p>
              <p className="font-semibold text-slate-800">{event.eventDate}</p>
            </div>
            <div>
              <p className="text-slate-400 flex items-center gap-1 mb-0.5">
                <Clock className="w-3.5 h-3.5" /> Time
              </p>
              <p className="font-semibold text-slate-800">{event.eventTime}</p>
            </div>
            <div>
              <p className="text-slate-400 flex items-center gap-1 mb-0.5">
                <MapPin className="w-3.5 h-3.5" /> Venue
              </p>
              <p className="font-semibold text-slate-800">{event.venue}</p>
            </div>
            <div>
              <p className="text-slate-400 flex items-center gap-1 mb-0.5">
                {event.isGroup ? (
                  <Users className="w-3.5 h-3.5" />
                ) : (
                  <User className="w-3.5 h-3.5" />
                )}
                Participation
              </p>
              <p className="font-semibold text-slate-800">
                {event.isGroup
                  ? `${event.minTeamSize}–${event.maxTeamSize} Members`
                  : "Solo Event"}
              </p>
            </div>
          </div>

          {/* Description & Rules */}
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                About this Event
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {event.description}
              </p>
            </div>

            {event.rules && (
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                  Rules &amp; Guidelines
                </h3>
                <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                  {event.rules}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {event.prizes && (
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80">
                  <p className="font-bold text-amber-900 flex items-center gap-1.5 mb-1">
                    <Award className="w-4 h-4 text-amber-600" />
                    Awards &amp; Recognition
                  </p>
                  <p className="text-amber-800">{event.prizes}</p>
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                <p className="font-bold text-slate-900 flex items-center gap-1.5 mb-1">
                  <Phone className="w-4 h-4 text-brand-600" />
                  Event Coordinator
                </p>
                <p className="text-slate-700">
                  {event.organizerName || "Cultural Committee"}
                  {event.organizerPhone ? ` • ${event.organizerPhone}` : ""}
                </p>
              </div>
            </div>
          </div>

          {/* Admin Quick Bar */}
          {isAdmin && (
            <div className="p-4 rounded-2xl bg-brand-50/60 border border-brand-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-brand-900 uppercase tracking-wide">
                    Admin Event Controls
                  </p>
                  <p className="text-xs text-brand-700">
                    {event.registrationCount} / {event.maxParticipants} confirmed
                    registrations
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={event.status}
                    disabled={updatingStatus}
                    onChange={(e) =>
                      handleStatusChange(e.target.value as EventStatus)
                    }
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-brand-200 bg-white text-slate-800"
                  >
                    {EVENT_STATUS_LIST.map((s) => (
                      <option key={s.value} value={s.value}>
                        Status: {s.label}
                      </option>
                    ))}
                  </select>

                  {onEditEvent && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEditEvent(event);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-800 hover:bg-slate-50"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                  )}

                  <a
                    href={`/api/events/${event.id}/export`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    Download Excel
                  </a>

                  <Link
                    href={`/admin/registrations?eventId=${event.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-700 text-white hover:bg-brand-800"
                  >
                    Participants
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Student Already Registered Box */}
          {!isAdmin && event.isRegistered && event.myRegistration && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  You are registered for this event!
                </div>
                <span className="text-xs font-mono bg-white px-2.5 py-1 rounded-lg border border-emerald-200 text-emerald-800">
                  ID: {event.myRegistration.id}
                </span>
              </div>
              {event.myRegistration.teamName && (
                <p className="text-xs text-emerald-800">
                  Team: <strong>{event.myRegistration.teamName}</strong> (
                  {event.myRegistration.totalMembers} members)
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/profile"
                  className="text-xs font-semibold text-emerald-800 underline hover:text-emerald-900"
                >
                  View in My Profile
                </Link>
                {event.status === "OPEN" && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleCancelRegistration}
                    className="text-xs font-semibold text-rose-700 hover:underline"
                  >
                    Cancel Registration
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Student Registration Form */}
          {canRegister && (
            <form
              onSubmit={handleRegister}
              className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Register for {event.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Please enter all required details manually for this event.
                  Confirmation mail will be sent to your login email{" "}
                  <strong>{user.email}</strong>.
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  {event.isGroup
                    ? "Team Leader Details *"
                    : "Participant Details *"}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={participantName}
                      onChange={(e) => setParticipantName(e.target.value)}
                      placeholder="Enter full name"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Roll Number *
                    </label>
                    <input
                      type="text"
                      value={participantRollNumber}
                      onChange={(e) =>
                        setParticipantRollNumber(e.target.value.toUpperCase())
                      }
                      placeholder="CB.EN.U4CSE23001"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl uppercase font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Email ID *
                    </label>
                    <input
                      type="email"
                      value={participantEmail}
                      onChange={(e) => setParticipantEmail(e.target.value)}
                      placeholder="Enter email address"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={participantPhone}
                      onChange={(e) => setParticipantPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Department *
                    </label>
                    <select
                      value={participantDepartment}
                      onChange={(e) => setParticipantDepartment(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
                      required
                    >
                      <option value="">Select department</option>
                      {DEPARTMENTS.filter((d) => d !== "Cultural Committee").map(
                        (dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Academic Year *
                    </label>
                    <select
                      value={participantAcademicYear}
                      onChange={(e) => setParticipantAcademicYear(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
                      required
                    >
                      <option value="">Select year</option>
                      {ACADEMIC_YEARS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {event.isGroup && (
                <div className="space-y-3 pt-2 border-t border-slate-200/80">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Team Name *
                    </label>
                    <input
                      type="text"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="e.g., Amrita Rhythms"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-700">
                        Additional Team Members ({totalTeamCount} /{" "}
                        {event.maxTeamSize} total)
                      </label>
                      {totalTeamCount < event.maxTeamSize && (
                        <button
                          type="button"
                          onClick={addTeamMember}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Member
                        </button>
                      )}
                    </div>

                    {extraMembers.map((member, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 bg-white rounded-xl border border-slate-200 items-center"
                      >
                        <input
                          type="text"
                          value={member.name}
                          onChange={(e) =>
                            updateMemberField(idx, "name", e.target.value)
                          }
                          placeholder={`Member #${idx + 2} Name *`}
                          className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                          required
                        />
                        <input
                          type="text"
                          value={member.rollNumber}
                          onChange={(e) =>
                            updateMemberField(
                              idx,
                              "rollNumber",
                              e.target.value.toUpperCase()
                            )
                          }
                          placeholder="Roll No. *"
                          className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg uppercase font-mono"
                          required
                        />
                        <input
                          type="email"
                          value={member.email}
                          onChange={(e) =>
                            updateMemberField(idx, "email", e.target.value)
                          }
                          placeholder="Email"
                          className="sm:col-span-3 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                        />
                        <input
                          type="tel"
                          value={member.phoneNumber}
                          onChange={(e) =>
                            updateMemberField(idx, "phoneNumber", e.target.value)
                          }
                          placeholder="Phone"
                          className="sm:col-span-2 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"
                        />
                        <div className="sm:col-span-1 flex items-center justify-end">
                          {totalTeamCount > event.minTeamSize ? (
                            <button
                              type="button"
                              onClick={() => removeTeamMember(idx)}
                              className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span className="text-[10px] font-semibold text-slate-400">
                              Req
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Performance / Track Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Song title, instrument needed, or special props"
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold rounded-xl shadow-sm transition disabled:opacity-60"
              >
                {submitting
                  ? "Confirming Registration..."
                  : "Confirm Registration (Free)"}
              </button>
            </form>
          )}

          {!isAdmin && !event.isRegistered && !canRegister && (
            <div className="p-4 rounded-xl bg-slate-100 text-xs text-slate-600 text-center font-medium">
              {isFull
                ? "This event has reached full capacity."
                : `Registrations are currently closed (Status: ${statusMeta.label}).`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
