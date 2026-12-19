"use client";

import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { BellRing, Pencil, Pin, Plus, Trash2 } from "lucide-react";
import { getUpdateCategoryMeta } from "@/lib/constants";
import type { FestEventWithMeta, LiveUpdate } from "@/lib/types";
import UpdateFormModal from "@/components/UpdateFormModal";

export default function AdminUpdatesPage() {
  const [updates, setUpdates] = useState<LiveUpdate[]>([]);
  const [events, setEvents] = useState<FestEventWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState<LiveUpdate | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [upRes, evRes] = await Promise.all([
        fetch("/api/updates", { cache: "no-store" }),
        fetch("/api/events", { cache: "no-store" }),
      ]);
      const [upJson, evJson] = await Promise.all([upRes.json(), evRes.json()]);
      if (upJson.success) setUpdates(upJson.data || []);
      if (evJson.success) setEvents(evJson.data || []);
    } catch {
      toast.error("Failed to load live updates.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const togglePin = async (upd: LiveUpdate) => {
    const res = await fetch(`/api/updates/${upd.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPinned: !upd.isPinned }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast.success(upd.isPinned ? "Unpinned" : "Pinned to top");
      loadData();
    } else {
      toast.error(json.message || "Update failed");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this live update?")) return;
    const res = await fetch(`/api/updates/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (res.ok && json.success) {
      toast.success("Update deleted");
      loadData();
    } else {
      toast.error(json.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Live Updates &amp; News Studio
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Publish announcements, schedule changes, and event highlights to the Home feed
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingUpdate(null);
            setShowModal(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Publish Live Update
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5">
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Loading updates...
          </div>
        ) : updates.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            <BellRing className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            No updates published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {updates.map((upd) => {
              const catMeta = getUpdateCategoryMeta(upd.category);
              return (
                <div
                  key={upd.id}
                  className={`p-5 rounded-2xl border flex flex-col justify-between gap-3 ${
                    upd.isPinned
                      ? "bg-brand-50/40 border-brand-200"
                      : "bg-slate-50 border-slate-200/80"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${catMeta.badgeClass}`}
                      >
                        {upd.category}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => togglePin(upd)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                            upd.isPinned
                              ? "bg-amber-100 text-amber-800 border-amber-300"
                              : "bg-white text-slate-600 border-slate-200"
                          }`}
                        >
                          <Pin className="w-3 h-3" />
                          {upd.isPinned ? "Pinned" : "Pin"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingUpdate(upd);
                            setShowModal(true);
                          }}
                          title="Edit update"
                          className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(upd.id)}
                          title="Delete update"
                          className="p-1.5 rounded-lg border border-slate-200 bg-white text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">
                      {upd.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed whitespace-pre-line">
                      {upd.content}
                    </p>
                    {upd.imageUrl && (
                      <img
                        src={upd.imageUrl}
                        alt={upd.title}
                        className="mt-3 w-full h-36 object-cover rounded-xl border border-slate-200"
                      />
                    )}
                  </div>

                  <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-200/70 flex justify-between">
                    <span>Author: {upd.authorName}</span>
                    <span>{new Date(upd.createdAt).toLocaleString("en-IN")}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <UpdateFormModal
        isOpen={showModal}
        events={events}
        initialUpdate={editingUpdate}
        onClose={() => {
          setShowModal(false);
          setEditingUpdate(null);
        }}
        onPublished={loadData}
      />
    </div>
  );
}
