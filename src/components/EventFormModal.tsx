"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, X } from "lucide-react";
import { EVENT_CATEGORIES, EVENT_STATUS_LIST } from "@/lib/constants";
import type { EventStatus, FestEvent } from "@/lib/types";

interface EventFormModalProps {
  isOpen: boolean;
  initialEvent: FestEvent | null;
  onClose: () => void;
  onSaved: () => void;
}

const DEFAULT_FORM = {
  title: "",
  category: EVENT_CATEGORIES[0],
  description: "",
  rules: "",
  venue: "",
  eventDate: "2026-03-20",
  eventTime: "10:00 AM",
  imageUrl: "/fallback.jpg",
  isGroup: false,
  minTeamSize: 2,
  maxTeamSize: 5,
  maxParticipants: 50,
  status: "OPEN" as EventStatus,
  organizerName: "",
  organizerPhone: "",
  prizes: "",
};

export default function EventFormModal({
  isOpen,
  initialEvent,
  onClose,
  onSaved,
}: EventFormModalProps) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (initialEvent) {
      setForm({
        title: initialEvent.title,
        category: initialEvent.category,
        description: initialEvent.description,
        rules: initialEvent.rules,
        venue: initialEvent.venue,
        eventDate: initialEvent.eventDate,
        eventTime: initialEvent.eventTime,
        imageUrl: initialEvent.imageUrl || "/fallback.jpg",
        isGroup: initialEvent.isGroup,
        minTeamSize: initialEvent.minTeamSize,
        maxTeamSize: initialEvent.maxTeamSize,
        maxParticipants: initialEvent.maxParticipants,
        status: initialEvent.status,
        organizerName: initialEvent.organizerName,
        organizerPhone: initialEvent.organizerPhone,
        prizes: initialEvent.prizes,
      });
    } else {
      setForm(DEFAULT_FORM);
    }
  }, [initialEvent, isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || "Image upload failed.");
        return;
      }
      setForm((prev) => ({ ...prev, imageUrl: data.data.url }));
      toast.success("Poster uploaded!");
    } catch {
      toast.error("Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = initialEvent ? `/api/events/${initialEvent.id}` : "/api/events";
      const method = initialEvent ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || "Could not save event.");
        return;
      }
      toast.success(initialEvent ? "Event updated!" : "Event published!");
      onSaved();
      onClose();
    } catch {
      toast.error("Network error while saving event.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-2xl max-h-[92dvh] overflow-y-auto border border-slate-200 p-5 sm:p-6 pb-8 sm:pb-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {initialEvent ? "Edit Cultural Event" : "Create New Event"}
            </h2>
            <p className="text-xs text-slate-500">
              Published events appear immediately on the student Events grid
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          {/* Poster Preview + Upload */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
            <img
              src={form.imageUrl || "/fallback.jpg"}
              alt="Event preview"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = "/fallback.jpg";
              }}
              className="w-full sm:w-36 h-24 rounded-xl object-cover border border-slate-200 bg-white flex-shrink-0"
            />
            <div className="flex-1 w-full space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-700 text-white hover:bg-brand-800 cursor-pointer">
                  {uploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="w-3.5 h-3.5" />
                  )}
                  {uploading ? "Uploading..." : "Upload Poster Image"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={uploading}
                  />
                </label>
                <span className="text-[11px] text-slate-500">
                  Max 4MB (JPG, PNG, WEBP)
                </span>
              </div>
              <input
                type="text"
                value={form.imageUrl}
                onChange={(e) =>
                  setForm((p) => ({ ...p, imageUrl: e.target.value }))
                }
                placeholder="Or paste an image URL..."
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Event Title *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., Nrityanjali — Classical Dance"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({ ...p, category: e.target.value }))
                }
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
              >
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status *
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value as EventStatus }))
                }
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl bg-white"
              >
                {EVENT_STATUS_LIST.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Date *
              </label>
              <input
                type="date"
                value={form.eventDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, eventDate: e.target.value }))
                }
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Time *
              </label>
              <input
                type="text"
                value={form.eventTime}
                onChange={(e) =>
                  setForm((p) => ({ ...p, eventTime: e.target.value }))
                }
                placeholder="10:00 AM"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Venue *
              </label>
              <input
                type="text"
                value={form.venue}
                onChange={(e) => setForm((p) => ({ ...p, venue: e.target.value }))}
                placeholder="Amriteshwari Hall"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Max Registrations (Slots) *
              </label>
              <input
                type="number"
                min={1}
                value={form.maxParticipants}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    maxParticipants: Number(e.target.value || 1),
                  }))
                }
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Coordinator Name
              </label>
              <input
                type="text"
                value={form.organizerName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, organizerName: e.target.value }))
                }
                placeholder="Meera Nair"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Coordinator Phone
              </label>
              <input
                type="text"
                value={form.organizerPhone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, organizerPhone: e.target.value }))
                }
                placeholder="9876543210"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
              />
            </div>

            {/* Solo vs Team */}
            <div className="sm:col-span-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isGroup}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, isGroup: e.target.checked }))
                  }
                  className="rounded text-brand-700 focus:ring-brand-500"
                />
                Team / Group Event
              </label>

              {form.isGroup && (
                <div className="flex items-center gap-3 text-xs">
                  <label className="flex items-center gap-1.5">
                    Min:
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={form.minTeamSize}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          minTeamSize: Number(e.target.value || 1),
                        }))
                      }
                      className="w-16 px-2 py-1 border border-slate-300 rounded-lg bg-white"
                    />
                  </label>
                  <label className="flex items-center gap-1.5">
                    Max:
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={form.maxTeamSize}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          maxTeamSize: Number(e.target.value || 1),
                        }))
                      }
                      className="w-16 px-2 py-1 border border-slate-300 rounded-lg bg-white"
                    />
                  </label>
                </div>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Prizes / Awards (Optional)
              </label>
              <input
                type="text"
                value={form.prizes}
                onChange={(e) => setForm((p) => ({ ...p, prizes: e.target.value }))}
                placeholder="1st: Trophy + Medal • 2nd: Silver • 3rd: Bronze"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description *
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Describe the cultural event, format, and highlights..."
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rules &amp; Guidelines
              </label>
              <textarea
                rows={3}
                value={form.rules}
                onChange={(e) => setForm((p) => ({ ...p, rules: e.target.value }))}
                placeholder="1. Time limit...&#10;2. Audio requirements..."
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-brand-700 hover:bg-brand-800 disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : initialEvent
                  ? "Save Changes"
                  : "Publish Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
