import { NextResponse } from "next/server";
import {
  hashPassword,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { createUser, findUserByEmail } from "@/lib/db";
import { jsonError } from "@/lib/api-helpers";
import { isValidEmail, isValidPhone, sanitizeText } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = sanitizeText(body.name, 120);
    const email = sanitizeText(body.email, 200).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";
    const rollNumber = sanitizeText(body.rollNumber, 50).toUpperCase();
    const phoneNumber = sanitizeText(body.phoneNumber, 20);
    const department = sanitizeText(body.department, 120);
    const academicYear = sanitizeText(body.academicYear, 40);

    if (
      !name ||
      !isValidEmail(email) ||
      password.length < 6 ||
      !rollNumber ||
      !isValidPhone(phoneNumber) ||
      !department ||
      !academicYear
    ) {
      return jsonError(
        "Please fill all fields properly (valid email, 10-digit phone, roll number, and password of at least 6 characters).",
        400
      );
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return jsonError("An account with this email already exists.", 409);
    }

    const passwordHash = await hashPassword(password);
    const user = await createUser({
      name,
      email,
      passwordHash,
      rollNumber,
      phoneNumber,
      department,
      academicYear,
      role: "STUDENT",
    });

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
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

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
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
