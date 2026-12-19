"use client";

import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  FileSpreadsheet,
  MapPin,
  Pencil,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { getEventStatusMeta } from "@/lib/constants";
import type { FestEventWithMeta } from "@/lib/types";

interface EventCardProps {
  event: FestEventWithMeta;
  isAdmin: boolean;
  onOpen: (event: FestEventWithMeta) => void;
  onEdit?: (event: FestEventWithMeta) => void;
  onDelete?: (event: FestEventWithMeta) => void;
}

export default function EventCard({
  event,
  isAdmin,
  onOpen,
  onEdit,
  onDelete,
}: EventCardProps) {
  const [imgSrc, setImgSrc] = useState(event.imageUrl || "/fallback.jpg");
  const statusMeta = getEventStatusMeta(event.status);
  const capacityPct = Math.min(
    100,
    Math.round((event.registrationCount / Math.max(1, event.maxParticipants)) * 100)
  );

  return (
    <div
      onClick={() => onOpen(event)}
      className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-brand-200 transition-all duration-200 overflow-hidden flex flex-col cursor-pointer"
    >
      {/* Top Poster Banner */}
      <div className="relative h-40 w-full bg-slate-100 overflow-hidden">
        <img
          src={imgSrc}
          alt={event.title}
          onError={() => setImgSrc("/fallback.jpg")}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-slate-900/20" />

        {/* Status Pill Top-Right */}
        <span
          className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shadow-sm bg-white/95 ${statusMeta.badgeClass}`}
        >
          {statusMeta.label}
        </span>

        {/* Registered Pill Top-Left */}
        {event.isRegistered && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-600 text-white shadow-sm">
            <CheckCircle2 className="w-3 h-3" />
            Registered
          </span>
        )}

        {/* Category Pill Bottom-Left */}
        <span className="absolute bottom-3 left-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 text-slate-800 shadow-sm">
          {event.category}
        </span>
      </div>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900 line-clamp-1 mb-2.5 group-hover:text-brand-700 transition-colors">
            {event.title}
          </h3>

          <div className="space-y-1.5 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span>{event.eventDate}</span>
              <span className="text-slate-300">•</span>
              <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span className="truncate">{event.eventTime}</span>
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span className="truncate">{event.venue}</span>
            </div>

            <div className="flex items-center gap-2">
              {event.isGroup ? (
                <>
                  <Users className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>
                    Team ({event.minTeamSize}–{event.maxTeamSize} members)
                  </span>
                </>
              ) : (
                <>
                  <User className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>Solo Participation</span>
                </>
              )}
            </div>
          </div>

          {/* Capacity Bar (matching reference screenshot) */}
          <div className="mt-3.5">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-slate-500 font-medium">
                Registrations ({event.registrationCount}/{event.maxParticipants})
              </span>
              <span className="font-semibold text-slate-700">{capacityPct}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-600 rounded-full transition-all duration-300"
                style={{ width: `${capacityPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wide text-slate-400">
              Coordinator
            </p>
            <p className="text-xs font-semibold text-slate-700 truncate">
              {event.organizerName || "Cultural Committee"}
            </p>
          </div>

          <div
            className="flex items-center gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onOpen(event)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-50 text-brand-700 hover:bg-brand-100 transition"
            >
              <Eye className="w-3.5 h-3.5" />
              {isAdmin ? "View" : event.isRegistered ? "Ticket" : "Open"}
            </button>

            {isAdmin && (
              <>
                <a
                  href={`/api/events/${event.id}/export`}
                  title="Download Excel (.xlsx)"
                  className="p-1.5 rounded-lg border border-slate-200 text-emerald-700 hover:bg-emerald-50 transition"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                </a>
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(event)}
                    title="Edit Event"
                    className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(event)}
                    title="Delete Event"
                    className="p-1.5 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
