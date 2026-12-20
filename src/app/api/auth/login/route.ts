import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { findUserByEmail } from "@/lib/db";
import { jsonError } from "@/lib/api-helpers";
import { extractRollNumberFromEmail, isValidEmail } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!isValidEmail(email) || !password) {
      return jsonError("Please enter a valid email ID and password.", 400);
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return jsonError("Invalid email ID or password.", 401);
    }

    if (user.status === "BLOCKED") {
      return jsonError(
        "Your account has been restricted by the fest committee.",
        403
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return jsonError("Invalid email ID or password.", 401);
    }

    const derivedRoll = extractRollNumberFromEmail(user.email);
    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: derivedRoll,
      role: user.role,
    });

    const response = NextResponse.json({
      success: true,
      message: "Login successful",
      data: {
        id: user.id,
        name: derivedRoll,
        email: user.email,
        role: user.role,
        department: user.department,
        rollNumber: derivedRoll,
      },
    });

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
    console.error("[AUTH/LOGIN]", error);
    return jsonError(
      error instanceof Error ? error.message : "Failed to sign in.",
      500
    );
  }
}
