import { NextResponse } from "next/server";
import {
  hashPassword,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { createUser, findUserByEmail } from "@/lib/db";
import { jsonError } from "@/lib/api-helpers";
import {
  extractRollNumberFromEmail,
  isValidEmail,
  sanitizeText,
} from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = sanitizeText(body.email, 200).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";

    if (!isValidEmail(email) || password.length < 6) {
      return jsonError(
        "Please enter a valid email ID and a password of at least 6 characters.",
        400
      );
    }

    const rollNumber = extractRollNumberFromEmail(email);
    if (!rollNumber) {
      return jsonError("Could not determine roll number from email ID.", 400);
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return jsonError("An account with this email already exists.", 409);
    }

    const passwordHash = await hashPassword(password);
    const user = await createUser({
      name: rollNumber,
      email,
      passwordHash,
      phoneNumber: sanitizeText(body.phoneNumber, 20),
      department: sanitizeText(body.department, 120),
      academicYear: sanitizeText(body.academicYear, 40),
      role: "STUDENT",
    });

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.rollNumber,
      role: user.role,
    });

    const response = NextResponse.json(
      {
        success: true,
        message: "Account created successfully!",
        data: user,
      },
      { status: 201 }
    );

    const isHttps =
      request.url.startsWith("https://") ||
      request.headers.get("x-forwarded-proto") === "https";

    // Session cookie (no maxAge/expires) so closing the browser clears the login
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("[AUTH/SIGNUP]", error);
    return jsonError(
      error instanceof Error ? error.message : "Failed to create account.",
      500
    );
  }
}
