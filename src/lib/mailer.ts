import nodemailer from "nodemailer";
import { FEST_NAME } from "./constants";
import type { FestEvent, SafeUser, TeamMember } from "./types";

interface RegistrationEmailInput {
  student: SafeUser;
  event: FestEvent;
  registrationId: string;
  participantName?: string;
  participantRollNumber?: string;
  participantDepartment?: string;
  participantAcademicYear?: string;
  participantPhone?: string;
  teamName: string;
  members: TeamMember[];
}

export interface EmailResult {
  sent: boolean;
  reason?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildConfirmationHtml({
  student,
  event,
  registrationId,
  participantName,
  participantRollNumber,
  participantDepartment,
  participantAcademicYear,
  participantPhone,
  teamName,
  members,
}: RegistrationEmailInput): string {
  const displayName = participantName || student.rollNumber || student.name;
  const displayRoll = participantRollNumber || student.rollNumber;
  const displayDept = participantDepartment || student.department || "-";
  const displayYear = participantAcademicYear || student.academicYear || "";
  const displayPhone = participantPhone || student.phoneNumber || "";
  const memberRows =
    members.length > 0
      ? `
      <div style="margin-top: 16px; text-align: left;">
        <p style="margin: 0 0 8px 0; font-weight: 700; color: #781833;">Team Members (${members.length})</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <thead>
            <tr style="background: #fdf2f4; color: #781833;">
              <th style="padding: 8px; border: 1px solid #f4a9ba; text-align: left;">Name</th>
              <th style="padding: 8px; border: 1px solid #f4a9ba; text-align: left;">Roll No.</th>
              <th style="padding: 8px; border: 1px solid #f4a9ba; text-align: left;">Role</th>
            </tr>
          </thead>
          <tbody>
            ${members
              .map(
                (m) => `
              <tr>
                <td style="padding: 8px; border: 1px solid #f9d0d9;">${escapeHtml(m.name)}</td>
                <td style="padding: 8px; border: 1px solid #f9d0d9;">${escapeHtml(m.rollNumber || "-")}</td>
                <td style="padding: 8px; border: 1px solid #f9d0d9;">${escapeHtml(m.role || "Participant")}</td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(FEST_NAME)} | Registration Confirmed</title>
</head>
<body style="margin: 0; padding: 24px; background-color: #f8fafc; font-family: 'Segoe UI', Arial, sans-serif; color: #1e293b;">
  <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);">
    <div style="background: linear-gradient(135deg, #8c1837, #c8264f); padding: 28px 24px; text-align: center; color: #ffffff;">
      <h1 style="margin: 0; font-size: 24px; letter-spacing: 0.5px;">${escapeHtml(FEST_NAME)}</h1>
      <p style="margin: 6px 0 0 0; font-size: 14px; opacity: 0.92;">Event Registration Confirmation</p>
    </div>
    <div style="padding: 28px 24px;">
      <p style="margin: 0 0 12px 0; font-size: 15px;">Dear <strong>${escapeHtml(displayName)}</strong>,</p>
      <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 1.6; color: #475569;">
        Your registration has been confirmed! View all your registered events anytime in your Profile.
      </p>

      <div style="background: #fdf2f4; border: 1px solid #f9d0d9; border-radius: 12px; padding: 18px;">
        <p style="margin: 0 0 8px 0; font-size: 18px; font-weight: 700; color: #8c1837;">${escapeHtml(event.title)}</p>
        <p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Registration ID:</strong> ${escapeHtml(registrationId)}</p>
        <p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Date &amp; Time:</strong> ${escapeHtml(event.eventDate)} at ${escapeHtml(event.eventTime)}</p>
        <p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Venue:</strong> ${escapeHtml(event.venue)}</p>
        <p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Participant / Roll No.:</strong> ${escapeHtml(displayRoll)} (${escapeHtml(displayDept)}${displayYear ? `, ${escapeHtml(displayYear)}` : ""})</p>
        ${displayPhone ? `<p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Phone:</strong> ${escapeHtml(displayPhone)}</p>` : ""}
        ${teamName ? `<p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Team Name:</strong> ${escapeHtml(teamName)}</p>` : ""}
        ${event.organizerName ? `<p style="margin: 4px 0; font-size: 13px; color: #334155;"><strong>Coordinator:</strong> ${escapeHtml(event.organizerName)} ${event.organizerPhone ? `(${escapeHtml(event.organizerPhone)})` : ""}</p>` : ""}
      </div>

      ${memberRows}

      <p style="margin: 24px 0 0 0; font-size: 13px; color: #64748b; line-height: 1.5;">
        See you at the stage!<br />
        <strong>Team ${escapeHtml(FEST_NAME)}</strong> • Amrita Vishwa Vidyapeetham, Coimbatore
      </p>
    </div>
  </div>
</body>
</html>`;
}

export async function sendRegistrationConfirmationEmail(
  input: RegistrationEmailInput
): Promise<EmailResult> {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    console.info(
      `[MAILER] SMTP not configured. Skipping confirmation email to ${input.student.email} for "${input.event.title}".`
    );
    return { sent: false, reason: "SMTP credentials not configured" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || `${FEST_NAME} <${user}>`,
      to: input.student.email,
      subject: `[${FEST_NAME}] Registration Confirmed: ${input.event.title}`,
      html: buildConfirmationHtml(input),
    });

    return { sent: true };
  } catch (error) {
    console.error("[MAILER] Failed to send confirmation email:", error);
    return {
      sent: false,
      reason: error instanceof Error ? error.message : "Email send failed",
    };
  }
}
