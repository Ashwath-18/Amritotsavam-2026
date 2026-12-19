"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, X } from "lucide-react";
import { UPDATE_CATEGORIES } from "@/lib/constants";
import type { FestEventWithMeta, LiveUpdate, UpdateCategory } from "@/lib/types";

interface UpdateFormModalProps {
  isOpen: boolean;
  events: FestEventWithMeta[];
  initialUpdate?: LiveUpdate | null;
  onClose: () => void;
  onPublished: () => void;
}

export default function UpdateFormModal({
  isOpen,
  events,
  initialUpdate = null,
  onClose,
  onPublished,
}: UpdateFormModalProps) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<UpdateCategory>("Announcement");
  const [eventId, setEventId] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialUpdate) {
      setTitle(initialUpdate.title);
      setContent(initialUpdate.content);
      setCategory(initialUpdate.category);
      setEventId(initialUpdate.eventId || "");
      setImageUrl(initialUpdate.imageUrl || "");
      setIsPinned(Boolean(initialUpdate.isPinned));
    } else {
      setTitle("");
      setContent("");
      setCategory("Announcement");
      setEventId("");
      setImageUrl("");
      setIsPinned(false);
    }
  }, [initialUpdate, isOpen]);

  if (!isOpen) return null;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || "Image upload failed.");
        return;
      }
      setImageUrl(data.data.url);
      toast.success("Image attached!");
    } catch {
      toast.error("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = initialUpdate ? `/api/updates/${initialUpdate.id}` : "/api/updates";
      const method = initialUpdate ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          category,
          eventId: eventId || null,
          imageUrl,
          isPinned,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || "Failed to save live update.");
        return;
      }
      toast.success(initialUpdate ? "Live update updated!" : "Live update published!");
      onPublished();
      onClose();
    } catch {
      toast.error("Network error.");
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
        className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full max-w-lg border border-slate-200 p-5 sm:p-6 pb-8 sm:pb-6 max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            {initialUpdate ? "Edit Live Update" : "Publish Live Update / News"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Headline *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Stage 2 Soundcheck Begins at 4:00 PM"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Update Type
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as UpdateCategory)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
              >
                {UPDATE_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.value}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Related Event (Optional)
              </label>
              <select
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white"
              >
                <option value="">General Fest Update</option>
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Details *
            </label>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the announcement, venue update, or results highlight..."
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl"
              required
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer">
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ImagePlus className="w-3.5 h-3.5" />
              )}
              {uploading ? "Uploading..." : "Attach Photo (Optional)"}
              <input
                type="file"
                accept="image/*"
                onChange={handleUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="rounded text-brand-700"
              />
              Pin to top of Home feed
            </label>
          </div>

          {imageUrl && (
            <img
              src={imageUrl}
              alt="Preview"
              className="w-full h-32 object-cover rounded-xl border border-slate-200"
            />
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-brand-700 text-white hover:bg-brand-800 disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : initialUpdate
                  ? "Save Changes"
                  : "Publish Live Update"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
