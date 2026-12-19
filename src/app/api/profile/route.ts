import { findUserById, listRegistrationsByUser, updateUser } from "@/lib/db";
import { jsonError, jsonOk, requireSession } from "@/lib/api-helpers";
import { isValidPhone, sanitizeText } from "@/lib/validators";

export async function GET() {
  try {
    const { session, error } = await requireSession();
    if (error) return error;

    const [user, registrations] = await Promise.all([
      findUserById(session.userId),
      listRegistrationsByUser(session.userId),
    ]);

    if (!user) return jsonError("User not found.", 404);
    return jsonOk({ user, registrations });
  } catch (error) {
    console.error("[PROFILE/GET]", error);
    return jsonError("Failed to load profile.", 500);
  }
}

export async function PUT(request: Request) {
  try {
    const { session, error } = await requireSession();
    if (error) return error;

    const body = await request.json();
    const phoneNumber = sanitizeText(body.phoneNumber, 20);
    const department = sanitizeText(body.department, 120);
    const academicYear = sanitizeText(body.academicYear, 40);

    if (phoneNumber && !isValidPhone(phoneNumber)) {
      return jsonError("Please enter a valid 10-digit phone number.", 400);
    }

    const updated = await updateUser(session.userId, {
      ...(phoneNumber ? { phoneNumber } : {}),
      ...(department ? { department } : {}),
      ...(academicYear ? { academicYear } : {}),
    });

    if (!updated) return jsonError("User not found.", 404);
    return jsonOk(updated, "Profile updated");
  } catch (error) {
    console.error("[PROFILE/PUT]", error);
    return jsonError("Failed to update profile.", 500);
  }
}
