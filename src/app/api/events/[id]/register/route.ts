import { cancelRegistration, registerForEvent } from "@/lib/db";
import { jsonError, jsonOk, requireSession } from "@/lib/api-helpers";
import { sendRegistrationConfirmationEmail } from "@/lib/mailer";
import { isValidEmail, isValidPhone, sanitizeText } from "@/lib/validators";
import type { TeamMember } from "@/lib/types";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { session, error } = await requireSession();
    if (error) return error;

    const { id: eventId } = await params;
    const body = await request.json().catch(() => ({}));
    const participantName = sanitizeText(body.participantName, 120);
    const participantRollNumber = sanitizeText(
      body.participantRollNumber,
      60
    ).toUpperCase();
    const participantEmail = sanitizeText(body.participantEmail, 200).toLowerCase();
    const participantPhone = sanitizeText(body.participantPhone, 20);
    const participantDepartment = sanitizeText(body.participantDepartment, 120);
    const participantAcademicYear = sanitizeText(body.participantAcademicYear, 40);
    const teamName = sanitizeText(body.teamName, 120);
    const notes = sanitizeText(body.notes, 500);

    if (
      !participantName ||
      !participantRollNumber ||
      !isValidEmail(participantEmail) ||
      !isValidPhone(participantPhone) ||
      !participantDepartment ||
      !participantAcademicYear
    ) {
      return jsonError(
        "Please manually enter all required details (name, roll number, valid email, 10-digit phone, department, and academic year).",
        400
      );
    }

    const rawMembers = Array.isArray(body.members) ? body.members : [];
    const members: TeamMember[] = rawMembers
      .map((m: Record<string, unknown>) => ({
        name: sanitizeText(m?.name, 120),
        email: sanitizeText(m?.email, 200).toLowerCase(),
        rollNumber: sanitizeText(m?.rollNumber, 60).toUpperCase(),
        phoneNumber: sanitizeText(m?.phoneNumber, 20),
        role: sanitizeText(m?.role, 40) || "Member",
      }))
      .filter((m: TeamMember) => Boolean(m.name));

    const { registration, event, student } = await registerForEvent({
      eventId,
      userId: session.userId,
      participantName,
      participantRollNumber,
      participantEmail,
      participantPhone,
      participantDepartment,
      participantAcademicYear,
      teamName,
      members,
      notes,
    });

    const emailResult = await sendRegistrationConfirmationEmail({
      student,
      event,
      registrationId: registration.id,
      participantName,
      participantRollNumber,
      participantDepartment,
      participantAcademicYear,
      participantPhone,
      teamName: registration.teamName,
      members: registration.members,
    });

    return jsonOk(
      {
        registration,
        emailSent: emailResult.sent,
        emailNote: emailResult.reason,
      },
      emailResult.sent
        ? "Registered! Confirmation email sent to your inbox."
        : "Registered successfully! Check My Profile for your confirmation.",
      201
    );
  } catch (error) {
    console.error("[EVENTS/REGISTER]", error);
    return jsonError(
      error instanceof Error ? error.message : "Failed to register for event.",
      400
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { session, error } = await requireSession();
    if (error) return error;

    const { id: eventId } = await params;
    const cancelled = await cancelRegistration(eventId, session.userId);
    if (!cancelled) {
      return jsonError("No active registration found for this event.", 404);
    }
    return jsonOk(null, "Registration cancelled.");
  } catch (error) {
    console.error("[EVENTS/UNREGISTER]", error);
    return jsonError("Failed to cancel registration.", 500);
  }
}
