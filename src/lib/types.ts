export type UserRole = "ADMIN" | "STUDENT";
export type UserStatus = "ACTIVE" | "BLOCKED";
export type EventStatus = "OPEN" | "UPCOMING" | "ONGOING" | "COMPLETED" | "CLOSED";
export type UpdateCategory =
  | "Announcement"
  | "Upcoming"
  | "Completed"
  | "Schedule Change"
  | "Results"
  | "News";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  rollNumber: string;
  phoneNumber: string;
  department: string;
  academicYear: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  rollNumber: string;
  phoneNumber: string;
  department: string;
  academicYear: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export interface SessionUser {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface FestEvent {
  id: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface FestEventWithMeta extends FestEvent {
  registrationCount: number;
  isRegistered: boolean;
  myRegistration?: Registration | null;
}

export interface TeamMember {
  name: string;
  email: string;
  rollNumber: string;
  phoneNumber: string;
  role: string;
}

export interface Registration {
  id: string;
  eventId: string;
  userId: string;
  participantName?: string;
  participantRollNumber?: string;
  participantEmail?: string;
  participantPhone?: string;
  participantDepartment?: string;
  participantAcademicYear?: string;
  teamName: string;
  totalMembers: number;
  members: TeamMember[];
  notes: string;
  status: "CONFIRMED" | "CANCELLED";
  createdAt: string;
  updatedAt: string;
}

export interface RegistrationDetail extends Registration {
  eventTitle: string;
  eventCategory: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  eventStatus: EventStatus;
  studentName: string;
  studentEmail: string;
  studentRollNumber: string;
  studentPhone: string;
  studentDepartment: string;
  studentAcademicYear: string;
}

export interface LiveUpdate {
  id: string;
  title: string;
  content: string;
  category: UpdateCategory;
  eventId: string | null;
  imageUrl: string;
  authorName: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventResult {
  id: string;
  eventId: string;
  eventTitle?: string;
  department: string;
  position: string;
  winnerName: string;
  points: number;
  remarks: string;
  createdAt: string;
}
