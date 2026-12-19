import type { EventStatus, UpdateCategory } from "./types";

export const FEST_NAME = process.env.NEXT_PUBLIC_FEST_NAME || "Amritotsavam 2026";
export const FEST_TAGLINE = "Annual Cultural Fest • Amrita Vishwa Vidyapeetham, Coimbatore";

export const DEPARTMENTS = [
  "AI",
  "CSE & Cyber",
  "ECE",
  "EEE",
  "Int. Sciences & Mass Communication",
  "Chemical, Civil & Aero",
  "MEE",
  "ASB / Management",
  "Cultural Committee",
];

export const ACADEMIC_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "PG / PhD"];

export const EVENT_CATEGORIES = [
  "Dance",
  "Music",
  "Drama & Theatre",
  "Fine Arts",
  "Literary",
  "Fashion",
  "Photography & Film",
  "Workshop",
  "Cultural Special",
  "Other",
];

export const EVENT_STATUS_LIST: {
  value: EventStatus;
  label: string;
  badgeClass: string;
}[] = [
  {
    value: "OPEN",
    label: "Open",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    value: "UPCOMING",
    label: "Upcoming",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    value: "ONGOING",
    label: "Ongoing",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    value: "COMPLETED",
    label: "Completed",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
  {
    value: "CLOSED",
    label: "Closed",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
];

export const UPDATE_CATEGORIES: {
  value: UpdateCategory;
  badgeClass: string;
}[] = [
  { value: "Announcement", badgeClass: "bg-brand-50 text-brand-700 border-brand-200" },
  { value: "Upcoming", badgeClass: "bg-sky-50 text-sky-700 border-sky-200" },
  { value: "Completed", badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  { value: "Schedule Change", badgeClass: "bg-amber-50 text-amber-800 border-amber-200" },
  { value: "Results", badgeClass: "bg-purple-50 text-purple-700 border-purple-200" },
  { value: "News", badgeClass: "bg-slate-100 text-slate-700 border-slate-200" },
];

export const RESULT_POSITIONS = [
  { label: "1st Place", defaultPoints: 10 },
  { label: "2nd Place", defaultPoints: 7 },
  { label: "3rd Place", defaultPoints: 5 },
  { label: "Special Mention", defaultPoints: 2 },
];

export function getEventStatusMeta(status: EventStatus) {
  return (
    EVENT_STATUS_LIST.find((item) => item.value === status) ||
    EVENT_STATUS_LIST[0]
  );
}

export function getUpdateCategoryMeta(category: UpdateCategory) {
  return (
    UPDATE_CATEGORIES.find((item) => item.value === category) ||
    UPDATE_CATEGORIES[0]
  );
}
