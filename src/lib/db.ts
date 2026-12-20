import crypto from "crypto";
import path from "path";
import { existsSync } from "fs";
import { mkdir, readFile, writeFile } from "fs/promises";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { isSupabaseConfigured } from "./storage";
import { extractRollNumberFromEmail } from "./validators";
import type {
  EventResult,
  EventStatus,
  FestEvent,
  FestEventWithMeta,
  LiveUpdate,
  Registration,
  RegistrationDetail,
  SafeUser,
  TeamMember,
  UpdateCategory,
  UserRecord,
  UserRole,
  UserStatus,
} from "./types";

interface LocalStoreData {
  users: UserRecord[];
  events: FestEvent[];
  registrations: Registration[];
  updates: LiveUpdate[];
  results: EventResult[];
}

const LOCAL_DB_PATH = path.join(process.cwd(), "data", "local-db.json");
let localWriteQueue: Promise<void> = Promise.resolve();

function toSafeUser(user: UserRecord): SafeUser {
  const derivedRoll = extractRollNumberFromEmail(user.email);
  return {
    id: user.id,
    name: user.name || derivedRoll,
    email: user.email,
    rollNumber: derivedRoll,
    phoneNumber: user.phoneNumber || "",
    department: user.department || "",
    academicYear: user.academicYear || "",
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
  };
}

function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase environment variables are missing. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}

function assertLocalAllowed() {
  if (process.env.VERCEL === "1" && !isSupabaseConfigured()) {
    throw new Error(
      "Production database is not configured. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables."
    );
  }
}

function buildInitialSeed(): LocalStoreData {
  const now = new Date().toISOString();
  const adminId = "00000000-0000-4000-8000-000000000001";
  const studentId = "00000000-0000-4000-8000-000000000002";

  const event1 = "10000000-0000-4000-8000-000000000001";
  const event2 = "10000000-0000-4000-8000-000000000002";
  const event3 = "10000000-0000-4000-8000-000000000003";
  const event4 = "10000000-0000-4000-8000-000000000004";
  const event5 = "10000000-0000-4000-8000-000000000005";
  const event6 = "10000000-0000-4000-8000-000000000006";

  return {
    users: [
      {
        id: adminId,
        name: "ADMIN",
        email: "admin@amritotsavam.edu",
        passwordHash: bcrypt.hashSync("Admin@2026", 10),
        rollNumber: "ADMIN",
        phoneNumber: "",
        department: "",
        academicYear: "",
        role: "ADMIN",
        status: "ACTIVE",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: studentId,
        name: "STUDENT",
        email: "student@cb.students.amrita.edu",
        passwordHash: bcrypt.hashSync("Student@2026", 10),
        rollNumber: "STUDENT",
        phoneNumber: "",
        department: "",
        academicYear: "",
        role: "STUDENT",
        status: "ACTIVE",
        createdAt: now,
        updatedAt: now,
      },
    ],
    events: [
      {
        id: event1,
        title: "Nrityanjali — Classical & Folk Dance",
        category: "Dance",
        description:
          "Celebrate rhythm and heritage on the main Amriteshwari Hall stage. Open to solo classical and folk dancers across all departments.",
        rules:
          "1. Performance duration: 4–6 minutes.\n2. Audio tracks must be submitted in MP3 format 2 hours before the slot.\n3. Props are allowed with prior approval from the stage coordinator.",
        venue: "Amriteshwari Hall",
        eventDate: "2026-03-20",
        eventTime: "10:00 AM",
        imageUrl: "/posters/dance.jpg",
        isGroup: false,
        minTeamSize: 1,
        maxTeamSize: 1,
        maxParticipants: 40,
        status: "OPEN",
        organizerName: "Meera Nair",
        organizerPhone: "9491550825",
        prizes: "1st: Trophy + Gold Medal • 2nd: Silver Medal • 3rd: Bronze Medal",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: event2,
        title: "Swara Tarang — Battle of Bands",
        category: "Music",
        description:
          "Bring your acoustic, fusion, or rock band to electrify the evening amphitheatre crowd with live original or cover sets.",
        rules:
          "1. Team size: 3 to 7 members.\n2. Standard drum kit and stage monitors provided; bring your own guitars/keyboards.\n3. Stage setup + performance window: 15 minutes total.",
        venue: "AB3 Open Air Amphitheatre",
        eventDate: "2026-03-21",
        eventTime: "05:30 PM",
        imageUrl: "/posters/music.jpg",
        isGroup: true,
        minTeamSize: 3,
        maxTeamSize: 7,
        maxParticipants: 20,
        status: "OPEN",
        organizerName: "Lingesh K V",
        organizerPhone: "9489762816",
        prizes: "1st: Championship Trophy • 2nd: Runner-Up Plaque",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: event3,
        title: "Rangabhoomi — Street Play (Nukkad Natak)",
        category: "Drama & Theatre",
        description:
          "High-energy street theatre spotlighting social themes through music, mime, and powerful ensemble storytelling.",
        rules:
          "1. Team size: 5 to 10 members.\n2. No microphones or electronic sound systems allowed.\n3. Maximum performance time: 12 minutes.",
        venue: "Academic Block 1 Quadrangle",
        eventDate: "2026-03-21",
        eventTime: "02:00 PM",
        imageUrl: "/posters/drama.jpg",
        isGroup: true,
        minTeamSize: 5,
        maxTeamSize: 10,
        maxParticipants: 15,
        status: "UPCOMING",
        organizerName: "Karthik Subramanian",
        organizerPhone: "9840011223",
        prizes: "Best Ensemble • Best Script • Best Performer",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: event4,
        title: "Chitrakala — Live Canvas & Mandala Art",
        category: "Fine Arts",
        description:
          "Express cultural motifs and contemporary themes on canvas within 2 hours using acrylics or ink.",
        rules:
          "1. Individual participation.\n2. A3 canvas sheet will be provided at the venue; bring your own brushes and colors.\n3. Theme will be revealed on the spot.",
        venue: "Sudhamani Hall Studio",
        eventDate: "2026-03-20",
        eventTime: "11:30 AM",
        imageUrl: "/posters/fine-arts.jpg",
        isGroup: false,
        minTeamSize: 1,
        maxTeamSize: 1,
        maxParticipants: 50,
        status: "OPEN",
        organizerName: "Divya S",
        organizerPhone: "9789022334",
        prizes: "1st, 2nd & 3rd Place Certificates & Art Kits",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: event5,
        title: "Vagdevi — Turncoat Debate & Elocution",
        category: "Literary",
        description:
          "Test wit, clarity, and rhetorical agility by switching stances on cultural and contemporary topics mid-speech.",
        rules:
          "1. Solo event.\n2. 3 minutes speaking time + 1 minute rebuttal.\n3. Languages: English.",
        venue: "ASB Seminar Hall 2",
        eventDate: "2026-03-19",
        eventTime: "09:30 AM",
        imageUrl: "/posters/literary.jpg",
        isGroup: false,
        minTeamSize: 1,
        maxTeamSize: 1,
        maxParticipants: 30,
        status: "COMPLETED",
        organizerName: "Prathibha Prasad",
        organizerPhone: "9491550825",
        prizes: "Best Orator Trophy & Department Points",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: event6,
        title: "Drishya — On-Campus Cultural Photowalk",
        category: "Photography & Film",
        description:
          "Capture the candid emotions, colors, and moments of Amritotsavam in a curated 3-frame visual story.",
        rules:
          "1. Solo entry (DSLR or Mobile).\n2. Basic color correction allowed; no AI generation or heavy manipulation.\n3. Submit 3 RAW + JPEG frames by 6:00 PM.",
        venue: "Main Campus Grounds",
        eventDate: "2026-03-20",
        eventTime: "01:00 PM",
        imageUrl: "/posters/photography.jpg",
        isGroup: false,
        minTeamSize: 1,
        maxTeamSize: 1,
        maxParticipants: 60,
        status: "ONGOING",
        organizerName: "Arjun Menon",
        organizerPhone: "9940880052",
        prizes: "Featured Campus Exhibition + Best Storyteller Award",
        createdAt: now,
        updatedAt: now,
      },
    ],
    registrations: [
      {
        id: "20000000-0000-4000-8000-000000000001",
        eventId: event1,
        userId: studentId,
        teamName: "",
        totalMembers: 1,
        members: [],
        notes: "Bharatanatyam — Varnam piece",
        status: "CONFIRMED",
        createdAt: now,
        updatedAt: now,
      },
    ],
    updates: [
      {
        id: "30000000-0000-4000-8000-000000000001",
        title: "Registrations Open for Amritotsavam 2026!",
        content:
          "Welcome to the official Amritotsavam 2026 portal. Browse upcoming cultural programs, register solo or with your team, and receive instant confirmation in your student mail.",
        category: "Announcement",
        eventId: null,
        imageUrl: "",
        authorName: "Cultural Fest Admin",
        isPinned: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "30000000-0000-4000-8000-000000000002",
        title: "Drishya Photowalk is Now Live Across Campus",
        content:
          "Participants checked in at the Main Quadrangle can begin capturing fest moments. Submit your 3-frame story before 6:00 PM today.",
        category: "Upcoming",
        eventId: event6,
        imageUrl: "",
        authorName: "Arjun Menon",
        isPinned: false,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "30000000-0000-4000-8000-000000000003",
        title: "Vagdevi Debate Concluded — Results Published!",
        content:
          "Congratulations to CSE & Cyber and AI departments for topping the Vagdevi Turncoat Debate finals. Check the Results tab for the updated leaderboard.",
        category: "Completed",
        eventId: event5,
        imageUrl: "",
        authorName: "Prathibha Prasad",
        isPinned: false,
        createdAt: now,
        updatedAt: now,
      },
    ],
    results: [
      {
        id: "40000000-0000-4000-8000-000000000001",
        eventId: event5,
        department: "CSE & Cyber",
        position: "1st Place",
        winnerName: "Rohan Iyer",
        points: 10,
        remarks: "Best Orator & Finalist",
        createdAt: now,
      },
      {
        id: "40000000-0000-4000-8000-000000000002",
        eventId: event5,
        department: "AI",
        position: "2nd Place",
        winnerName: "Sneha Nair",
        points: 7,
        remarks: "Strong rebuttal round",
        createdAt: now,
      },
    ],
  };
}

async function readLocalStore(): Promise<LocalStoreData> {
  assertLocalAllowed();
  if (!existsSync(LOCAL_DB_PATH)) {
    const seeded = buildInitialSeed();
    await mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
    await writeFile(LOCAL_DB_PATH, JSON.stringify(seeded, null, 2), "utf8");
    return seeded;
  }
  const raw = await readFile(LOCAL_DB_PATH, "utf8");
  return JSON.parse(raw) as LocalStoreData;
}

async function mutateLocalStore<T>(
  mutator: (store: LocalStoreData) => T | Promise<T>
): Promise<T> {
  let result!: T;
  const task = localWriteQueue.then(async () => {
    const store = await readLocalStore();
    result = await mutator(store);
    await mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true });
    await writeFile(LOCAL_DB_PATH, JSON.stringify(store, null, 2), "utf8");
  });
  localWriteQueue = task.catch(() => undefined);
  await task;
  return result;
}

/* ---------- Row Mappers (Supabase snake_case -> camelCase) ---------- */

function mapUserRow(row: Record<string, unknown>): UserRecord {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    passwordHash: String(row.password_hash),
    rollNumber: String(row.roll_number),
    phoneNumber: String(row.phone_number),
    department: String(row.department),
    academicYear: String(row.academic_year),
    role: row.role as UserRole,
    status: row.status as UserStatus,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapEventRow(row: Record<string, unknown>): FestEvent {
  return {
    id: String(row.id),
    title: String(row.title),
    category: String(row.category),
    description: String(row.description),
    rules: String(row.rules || ""),
    venue: String(row.venue),
    eventDate: String(row.event_date),
    eventTime: String(row.event_time),
    imageUrl: String(row.image_url || "/fallback.jpg"),
    isGroup: Boolean(row.is_group),
    minTeamSize: Number(row.min_team_size || 1),
    maxTeamSize: Number(row.max_team_size || 1),
    maxParticipants: Number(row.max_participants || 100),
    status: row.status as EventStatus,
    organizerName: String(row.organizer_name || ""),
    organizerPhone: String(row.organizer_phone || ""),
    prizes: String(row.prizes || ""),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapRegistrationRow(row: Record<string, unknown>): Registration {
  return {
    id: String(row.id),
    eventId: String(row.event_id),
    userId: String(row.user_id),
    participantName: String(row.participant_name || ""),
    participantRollNumber: String(row.participant_roll_number || ""),
    participantEmail: String(row.participant_email || ""),
    participantPhone: String(row.participant_phone || ""),
    participantDepartment: String(row.participant_department || ""),
    participantAcademicYear: String(row.participant_academic_year || ""),
    teamName: String(row.team_name || ""),
    totalMembers: Number(row.total_members || 1),
    members: Array.isArray(row.members) ? (row.members as TeamMember[]) : [],
    notes: String(row.notes || ""),
    status: row.status as "CONFIRMED" | "CANCELLED",
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapUpdateRow(row: Record<string, unknown>): LiveUpdate {
  return {
    id: String(row.id),
    title: String(row.title),
    content: String(row.content),
    category: row.category as UpdateCategory,
    eventId: row.event_id ? String(row.event_id) : null,
    imageUrl: String(row.image_url || ""),
    authorName: String(row.author_name || "Admin"),
    isPinned: Boolean(row.is_pinned),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapResultRow(row: Record<string, unknown>): EventResult {
  const joinedEvent = row.events as { title?: string } | null | undefined;
  return {
    id: String(row.id),
    eventId: String(row.event_id),
    eventTitle: joinedEvent?.title ? String(joinedEvent.title) : undefined,
    department: String(row.department),
    position: String(row.position),
    winnerName: String(row.winner_name),
    points: Number(row.points || 0),
    remarks: String(row.remarks || ""),
    createdAt: String(row.created_at),
  };
}

/* ============================================================================
 * Users
 * ============================================================================ */

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const normalized = email.trim().toLowerCase();
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("users")
      .select("*")
      .eq("email", normalized)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapUserRow(data) : null;
  }
  const store = await readLocalStore();
  return store.users.find((u) => u.email.toLowerCase() === normalized) || null;
}

export async function findUserById(id: string): Promise<SafeUser | null> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("users")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? toSafeUser(mapUserRow(data)) : null;
  }
  const store = await readLocalStore();
  const user = store.users.find((u) => u.id === id);
  return user ? toSafeUser(user) : null;
}

export async function listUsers(): Promise<SafeUser[]> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("users")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []).map((row) => toSafeUser(mapUserRow(row)));
  }
  const store = await readLocalStore();
  return [...store.users]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(toSafeUser);
}

export async function createUser(input: {
  name?: string;
  email: string;
  passwordHash: string;
  phoneNumber?: string;
  department?: string;
  academicYear?: string;
  role?: UserRole;
}): Promise<SafeUser> {
  const email = input.email.trim().toLowerCase();
  const rollNumber = extractRollNumberFromEmail(email);
  const name = (input.name || "").trim() || rollNumber;
  const phoneNumber = (input.phoneNumber || "").trim();
  const department = (input.department || "").trim();
  const academicYear = (input.academicYear || "").trim();

  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("users")
      .insert({
        name,
        email,
        password_hash: input.passwordHash,
        roll_number: rollNumber,
        phone_number: phoneNumber,
        department,
        academic_year: academicYear,
        role: input.role || "STUDENT",
        status: "ACTIVE",
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return toSafeUser(mapUserRow(data));
  }

  return mutateLocalStore((store) => {
    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error("An account with this email already exists.");
    }
    const now = new Date().toISOString();
    const record: UserRecord = {
      id: crypto.randomUUID(),
      name,
      email,
      passwordHash: input.passwordHash,
      rollNumber,
      phoneNumber,
      department,
      academicYear,
      role: input.role || "STUDENT",
      status: "ACTIVE",
      createdAt: now,
      updatedAt: now,
    };
    store.users.push(record);
    return toSafeUser(record);
  });
}

export async function deleteUserById(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("users")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return Boolean(data);
  }

  return mutateLocalStore((store) => {
    const before = store.users.length;
    store.users = store.users.filter((u) => u.id !== id);
    if (store.users.length < before) {
      store.registrations = store.registrations.filter((r) => r.userId !== id);
      return true;
    }
    return false;
  });
}

export async function updateUser(
  id: string,
  patch: Partial<{
    name: string;
    phoneNumber: string;
    department: string;
    academicYear: string;
    role: UserRole;
    status: UserStatus;
  }>
): Promise<SafeUser | null> {
  if (isSupabaseConfigured()) {
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.name !== undefined) payload.name = patch.name;
    if (patch.phoneNumber !== undefined) payload.phone_number = patch.phoneNumber;
    if (patch.department !== undefined) payload.department = patch.department;
    if (patch.academicYear !== undefined) payload.academic_year = patch.academicYear;
    if (patch.role !== undefined) payload.role = patch.role;
    if (patch.status !== undefined) payload.status = patch.status;

    const { data, error } = await getSupabase()
      .from("users")
      .update(payload)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? toSafeUser(mapUserRow(data)) : null;
  }

  return mutateLocalStore((store) => {
    const user = store.users.find((u) => u.id === id);
    if (!user) return null;
    if (patch.name !== undefined) user.name = patch.name;
    if (patch.phoneNumber !== undefined) user.phoneNumber = patch.phoneNumber;
    if (patch.department !== undefined) user.department = patch.department;
    if (patch.academicYear !== undefined) user.academicYear = patch.academicYear;
    if (patch.role !== undefined) user.role = patch.role;
    if (patch.status !== undefined) user.status = patch.status;
    user.updatedAt = new Date().toISOString();
    return toSafeUser(user);
  });
}

/* ============================================================================
 * Events
 * ============================================================================ */

export async function listEvents(currentUserId?: string): Promise<FestEventWithMeta[]> {
  if (isSupabaseConfigured()) {
    const supabase = getSupabase();
    const [{ data: events, error: evErr }, { data: regs, error: regErr }] =
      await Promise.all([
        supabase.from("events").select("*").order("event_date", { ascending: true }),
        supabase
          .from("registrations")
          .select("*")
          .eq("status", "CONFIRMED"),
      ]);
    if (evErr) throw new Error(evErr.message);
    if (regErr) throw new Error(regErr.message);

    const mappedRegs = (regs || []).map(mapRegistrationRow);
    return (events || []).map((row) => {
      const ev = mapEventRow(row);
      const eventRegs = mappedRegs.filter((r) => r.eventId === ev.id);
      const myReg = currentUserId
        ? eventRegs.find((r) => r.userId === currentUserId) || null
        : null;
      return {
        ...ev,
        registrationCount: eventRegs.length,
        isRegistered: Boolean(myReg),
        myRegistration: myReg,
      };
    });
  }

  const store = await readLocalStore();
  const confirmedRegs = store.registrations.filter((r) => r.status === "CONFIRMED");
  return [...store.events]
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
    .map((ev) => {
      const eventRegs = confirmedRegs.filter((r) => r.eventId === ev.id);
      const myReg = currentUserId
        ? eventRegs.find((r) => r.userId === currentUserId) || null
        : null;
      return {
        ...ev,
        registrationCount: eventRegs.length,
        isRegistered: Boolean(myReg),
        myRegistration: myReg,
      };
    });
}

export async function getEventById(
  id: string,
  currentUserId?: string
): Promise<FestEventWithMeta | null> {
  const all = await listEvents(currentUserId);
  return all.find((e) => e.id === id) || null;
}

export async function createEvent(input: {
  title: string;
  category: string;
  description: string;
  rules: string;
  venue: string;
  eventDate: string;
  eventTime: string;
  imageUrl: string;
  isGroup: boolean;
  minTeamSize: number;
  maxTeamSize: number;
  maxParticipants: number;
  status: EventStatus;
  organizerName: string;
  organizerPhone: string;
  prizes: string;
}): Promise<FestEvent> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("events")
      .insert({
        title: input.title,
        category: input.category,
        description: input.description,
        rules: input.rules,
        venue: input.venue,
        event_date: input.eventDate,
        event_time: input.eventTime,
        image_url: input.imageUrl || "/fallback.jpg",
        is_group: input.isGroup,
        min_team_size: input.isGroup ? input.minTeamSize : 1,
        max_team_size: input.isGroup ? input.maxTeamSize : 1,
        max_participants: input.maxParticipants,
        status: input.status,
        organizer_name: input.organizerName,
        organizer_phone: input.organizerPhone,
        prizes: input.prizes,
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapEventRow(data);
  }

  return mutateLocalStore((store) => {
    const now = new Date().toISOString();
    const record: FestEvent = {
      id: crypto.randomUUID(),
      title: input.title,
      category: input.category,
      description: input.description,
      rules: input.rules,
      venue: input.venue,
      eventDate: input.eventDate,
      eventTime: input.eventTime,
      imageUrl: input.imageUrl || "/fallback.jpg",
      isGroup: input.isGroup,
      minTeamSize: input.isGroup ? input.minTeamSize : 1,
      maxTeamSize: input.isGroup ? input.maxTeamSize : 1,
      maxParticipants: input.maxParticipants,
      status: input.status,
      organizerName: input.organizerName,
      organizerPhone: input.organizerPhone,
      prizes: input.prizes,
      createdAt: now,
      updatedAt: now,
    };
    store.events.push(record);
    return record;
  });
}

export async function updateEvent(
  id: string,
  patch: Partial<Omit<FestEvent, "id" | "createdAt" | "updatedAt">>
): Promise<FestEvent | null> {
  if (isSupabaseConfigured()) {
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.title !== undefined) payload.title = patch.title;
    if (patch.category !== undefined) payload.category = patch.category;
    if (patch.description !== undefined) payload.description = patch.description;
    if (patch.rules !== undefined) payload.rules = patch.rules;
    if (patch.venue !== undefined) payload.venue = patch.venue;
    if (patch.eventDate !== undefined) payload.event_date = patch.eventDate;
    if (patch.eventTime !== undefined) payload.event_time = patch.eventTime;
    if (patch.imageUrl !== undefined) payload.image_url = patch.imageUrl;
    if (patch.isGroup !== undefined) payload.is_group = patch.isGroup;
    if (patch.minTeamSize !== undefined) payload.min_team_size = patch.minTeamSize;
    if (patch.maxTeamSize !== undefined) payload.max_team_size = patch.maxTeamSize;
    if (patch.maxParticipants !== undefined) payload.max_participants = patch.maxParticipants;
    if (patch.status !== undefined) payload.status = patch.status;
    if (patch.organizerName !== undefined) payload.organizer_name = patch.organizerName;
    if (patch.organizerPhone !== undefined) payload.organizer_phone = patch.organizerPhone;
    if (patch.prizes !== undefined) payload.prizes = patch.prizes;

    const { data, error } = await getSupabase()
      .from("events")
      .update(payload)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapEventRow(data) : null;
  }

  return mutateLocalStore((store) => {
    const ev = store.events.find((e) => e.id === id);
    if (!ev) return null;
    Object.assign(ev, patch, { updatedAt: new Date().toISOString() });
    if (!ev.isGroup) {
      ev.minTeamSize = 1;
      ev.maxTeamSize = 1;
    }
    return ev;
  });
}

export async function deleteEvent(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const { error } = await getSupabase().from("events").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }

  return mutateLocalStore((store) => {
    const before = store.events.length;
    store.events = store.events.filter((e) => e.id !== id);
    store.registrations = store.registrations.filter((r) => r.eventId !== id);
    store.results = store.results.filter((r) => r.eventId !== id);
    return store.events.length < before;
  });
}

/* ============================================================================
 * Registrations
 * ============================================================================ */

export async function registerForEvent(input: {
  eventId: string;
  userId: string;
  participantName: string;
  participantRollNumber: string;
  participantEmail: string;
  participantPhone: string;
  participantDepartment: string;
  participantAcademicYear: string;
  teamName: string;
  members: TeamMember[];
  notes: string;
}): Promise<{ registration: Registration; event: FestEvent; student: SafeUser }> {
  const student = await findUserById(input.userId);
  if (!student) throw new Error("Student account not found.");
  if (student.status === "BLOCKED") {
    throw new Error("Your account is blocked. Contact the fest committee.");
  }

  const event = await getEventById(input.eventId, input.userId);
  if (!event) throw new Error("Event not found.");
  if (event.status !== "OPEN") {
    throw new Error(`Registrations are not open for "${event.title}" (Status: ${event.status}).`);
  }
  if (event.isRegistered) {
    throw new Error("You have already registered for this event.");
  }
  if (event.registrationCount >= event.maxParticipants) {
    throw new Error("This event has reached its maximum registration capacity.");
  }

  const totalMembers = event.isGroup ? input.members.length : 1;
  if (event.isGroup) {
    if (!input.teamName.trim()) {
      throw new Error("Team name is required for group events.");
    }
    if (totalMembers < event.minTeamSize || totalMembers > event.maxTeamSize) {
      throw new Error(
        `Team size must be between ${event.minTeamSize} and ${event.maxTeamSize} members.`
      );
    }
  }

  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("registrations")
      .insert({
        event_id: input.eventId,
        user_id: input.userId,
        participant_name: input.participantName.trim(),
        participant_roll_number: input.participantRollNumber.trim().toUpperCase(),
        participant_email: input.participantEmail.trim().toLowerCase(),
        participant_phone: input.participantPhone.trim(),
        participant_department: input.participantDepartment.trim(),
        participant_academic_year: input.participantAcademicYear.trim(),
        team_name: event.isGroup ? input.teamName.trim() : "",
        total_members: totalMembers,
        members: event.isGroup ? input.members : [],
        notes: input.notes.trim(),
        status: "CONFIRMED",
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return { registration: mapRegistrationRow(data), event, student };
  }

  return mutateLocalStore((store) => {
    const existing = store.registrations.find(
      (r) =>
        r.eventId === input.eventId &&
        r.userId === input.userId &&
        r.status === "CONFIRMED"
    );
    if (existing) {
      throw new Error("You have already registered for this event.");
    }
    const activeCount = store.registrations.filter(
      (r) => r.eventId === input.eventId && r.status === "CONFIRMED"
    ).length;
    if (activeCount >= event.maxParticipants) {
      throw new Error("This event has reached its maximum registration capacity.");
    }
    const now = new Date().toISOString();
    const record: Registration = {
      id: `REG-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      eventId: input.eventId,
      userId: input.userId,
      participantName: input.participantName.trim(),
      participantRollNumber: input.participantRollNumber.trim().toUpperCase(),
      participantEmail: input.participantEmail.trim().toLowerCase(),
      participantPhone: input.participantPhone.trim(),
      participantDepartment: input.participantDepartment.trim(),
      participantAcademicYear: input.participantAcademicYear.trim(),
      teamName: event.isGroup ? input.teamName.trim() : "",
      totalMembers,
      members: event.isGroup ? input.members : [],
      notes: input.notes.trim(),
      status: "CONFIRMED",
      createdAt: now,
      updatedAt: now,
    };
    store.registrations.push(record);
    return { registration: record, event, student };
  });
}

export async function deleteRegistrationById(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("registrations")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return Boolean(data);
  }

  return mutateLocalStore((store) => {
    const before = store.registrations.length;
    store.registrations = store.registrations.filter((r) => r.id !== id);
    return store.registrations.length < before;
  });
}

export async function cancelRegistration(
  eventId: string,
  userId: string
): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const { error } = await getSupabase()
      .from("registrations")
      .update({ status: "CANCELLED", updated_at: new Date().toISOString() })
      .eq("event_id", eventId)
      .eq("user_id", userId)
      .eq("status", "CONFIRMED");
    if (error) throw new Error(error.message);
    return true;
  }

  return mutateLocalStore((store) => {
    const reg = store.registrations.find(
      (r) =>
        r.eventId === eventId &&
        r.userId === userId &&
        r.status === "CONFIRMED"
    );
    if (!reg) return false;
    reg.status = "CANCELLED";
    reg.updatedAt = new Date().toISOString();
    return true;
  });
}

async function hydrateRegistrationDetails(
  filter: { userId?: string; eventId?: string }
): Promise<RegistrationDetail[]> {
  if (isSupabaseConfigured()) {
    let query = getSupabase()
      .from("registrations")
      .select(
        `*,
         events ( title, category, event_date, event_time, venue, status ),
         users ( name, email, roll_number, phone_number, department, academic_year )`
      )
      .eq("status", "CONFIRMED")
      .order("created_at", { ascending: false });

    if (filter.userId) query = query.eq("user_id", filter.userId);
    if (filter.eventId) query = query.eq("event_id", filter.eventId);

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    return (data || []).map((row) => {
      const reg = mapRegistrationRow(row);
      const ev = (row.events || {}) as Record<string, string>;
      const usr = (row.users || {}) as Record<string, string>;
      const derivedRoll = usr.email ? extractRollNumberFromEmail(usr.email) : "";
      return {
        ...reg,
        eventTitle: ev.title || "Deleted Event",
        eventCategory: ev.category || "Other",
        eventDate: ev.event_date || "",
        eventTime: ev.event_time || "",
        venue: ev.venue || "",
        eventStatus: (ev.status as EventStatus) || "OPEN",
        studentName: reg.participantName || usr.name || derivedRoll || "Unknown",
        studentEmail: reg.participantEmail || usr.email || "",
        studentRollNumber: reg.participantRollNumber || derivedRoll || usr.roll_number || "",
        studentPhone: reg.participantPhone || usr.phone_number || "",
        studentDepartment: reg.participantDepartment || usr.department || "",
        studentAcademicYear: reg.participantAcademicYear || usr.academic_year || "",
      };
    });
  }

  const store = await readLocalStore();
  return store.registrations
    .filter((r) => {
      if (r.status !== "CONFIRMED") return false;
      if (filter.userId && r.userId !== filter.userId) return false;
      if (filter.eventId && r.eventId !== filter.eventId) return false;
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((reg) => {
      const ev = store.events.find((e) => e.id === reg.eventId);
      const usr = store.users.find((u) => u.id === reg.userId);
      const derivedRoll = usr?.email ? extractRollNumberFromEmail(usr.email) : "";
      return {
        ...reg,
        eventTitle: ev?.title || "Deleted Event",
        eventCategory: ev?.category || "Other",
        eventDate: ev?.eventDate || "",
        eventTime: ev?.eventTime || "",
        venue: ev?.venue || "",
        eventStatus: ev?.status || "OPEN",
        studentName: reg.participantName || usr?.name || derivedRoll || "Unknown",
        studentEmail: reg.participantEmail || usr?.email || "",
        studentRollNumber: reg.participantRollNumber || derivedRoll || usr?.rollNumber || "",
        studentPhone: reg.participantPhone || usr?.phoneNumber || "",
        studentDepartment: reg.participantDepartment || usr?.department || "",
        studentAcademicYear: reg.participantAcademicYear || usr?.academicYear || "",
      };
    });
}

export function listRegistrationsByUser(userId: string) {
  return hydrateRegistrationDetails({ userId });
}

export function listRegistrationsByEvent(eventId: string) {
  return hydrateRegistrationDetails({ eventId });
}

export function listAllRegistrations() {
  return hydrateRegistrationDetails({});
}

/* ============================================================================
 * Live Updates & News
 * ============================================================================ */

export async function listUpdates(): Promise<LiveUpdate[]> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("live_updates")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []).map(mapUpdateRow);
  }

  const store = await readLocalStore();
  return [...store.updates].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export async function createUpdate(input: {
  title: string;
  content: string;
  category: UpdateCategory;
  eventId?: string | null;
  imageUrl?: string;
  authorName: string;
  isPinned?: boolean;
}): Promise<LiveUpdate> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("live_updates")
      .insert({
        title: input.title,
        content: input.content,
        category: input.category,
        event_id: input.eventId || null,
        image_url: input.imageUrl || "",
        author_name: input.authorName,
        is_pinned: Boolean(input.isPinned),
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    return mapUpdateRow(data);
  }

  return mutateLocalStore((store) => {
    const now = new Date().toISOString();
    const record: LiveUpdate = {
      id: crypto.randomUUID(),
      title: input.title,
      content: input.content,
      category: input.category,
      eventId: input.eventId || null,
      imageUrl: input.imageUrl || "",
      authorName: input.authorName,
      isPinned: Boolean(input.isPinned),
      createdAt: now,
      updatedAt: now,
    };
    store.updates.unshift(record);
    return record;
  });
}

export async function updateLiveUpdate(
  id: string,
  patch: Partial<Omit<LiveUpdate, "id" | "createdAt" | "updatedAt">>
): Promise<LiveUpdate | null> {
  if (isSupabaseConfigured()) {
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.title !== undefined) payload.title = patch.title;
    if (patch.content !== undefined) payload.content = patch.content;
    if (patch.category !== undefined) payload.category = patch.category;
    if (patch.eventId !== undefined) payload.event_id = patch.eventId;
    if (patch.imageUrl !== undefined) payload.image_url = patch.imageUrl;
    if (patch.isPinned !== undefined) payload.is_pinned = patch.isPinned;

    const { data, error } = await getSupabase()
      .from("live_updates")
      .update(payload)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ? mapUpdateRow(data) : null;
  }

  return mutateLocalStore((store) => {
    const item = store.updates.find((u) => u.id === id);
    if (!item) return null;
    Object.assign(item, patch, { updatedAt: new Date().toISOString() });
    return item;
  });
}

export async function deleteLiveUpdate(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const { error } = await getSupabase().from("live_updates").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }

  return mutateLocalStore((store) => {
    const before = store.updates.length;
    store.updates = store.updates.filter((u) => u.id !== id);
    return store.updates.length < before;
  });
}

/* ============================================================================
 * Results & Scoreboard
 * ============================================================================ */

export async function listResults(): Promise<EventResult[]> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("results")
      .select("*, events ( title )")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []).map(mapResultRow);
  }

  const store = await readLocalStore();
  return [...store.results]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((r) => ({
      ...r,
      eventTitle: store.events.find((e) => e.id === r.eventId)?.title || "Event",
    }));
}

export async function createResult(input: {
  eventId: string;
  department: string;
  position: string;
  winnerName: string;
  points: number;
  remarks?: string;
}): Promise<EventResult> {
  if (isSupabaseConfigured()) {
    const { data, error } = await getSupabase()
      .from("results")
      .insert({
        event_id: input.eventId,
        department: input.department,
        position: input.position,
        winner_name: input.winnerName,
        points: input.points,
        remarks: input.remarks || "",
      })
      .select("*, events ( title )")
      .single();
    if (error) throw new Error(error.message);
    return mapResultRow(data);
  }

  return mutateLocalStore((store) => {
    const record: EventResult = {
      id: crypto.randomUUID(),
      eventId: input.eventId,
      department: input.department,
      position: input.position,
      winnerName: input.winnerName,
      points: input.points,
      remarks: input.remarks || "",
      createdAt: new Date().toISOString(),
    };
    store.results.unshift(record);
    return {
      ...record,
      eventTitle: store.events.find((e) => e.id === input.eventId)?.title || "Event",
    };
  });
}

export async function deleteResult(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const { error } = await getSupabase().from("results").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return true;
  }

  return mutateLocalStore((store) => {
    const before = store.results.length;
    store.results = store.results.filter((r) => r.id !== id);
    return store.results.length < before;
  });
}
