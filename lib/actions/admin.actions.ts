"use server";

import { cookies } from "next/headers";
import { parseStringify } from "../utils";

const ADMIN_PASSKEY =
  process.env.ADMIN_PASSKEY ||
  process.env.NEXT_PUBLIC_ADMIN_PASSKEY ||
  "111111";

// 1. VERIFY ADMIN PASSKEY & SET HTTP-ONLY SESSION COOKIE
export const verifyAdminPasskeyServer = async (passkey: string) => {
  try {
    if (passkey === ADMIN_PASSKEY) {
      const cookieStore = cookies();
      cookieStore.set("admin_session", "authenticated", {
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24, // 24 hours session
        sameSite: "lax",
      });

      return parseStringify({ success: true });
    } else {
      return parseStringify({
        success: false,
        error: "Invalid admin passkey. Please try again.",
      });
    }
  } catch (error: any) {
    console.error("Error verifying admin passkey:", error);
    return parseStringify({
      success: false,
      error: "Server authentication error",
    });
  }
};

// 2. CHECK IF ADMIN IS AUTHENTICATED
export const isAdminAuthenticated = async () => {
  try {
    const cookieStore = cookies();
    const session = cookieStore.get("admin_session")?.value;
    return session === "authenticated";
  } catch (err) {
    return false;
  }
};

// 3. LOGOUT ADMIN (CLEAR SESSION COOKIE)
export const logoutAdmin = async () => {
  try {
    const cookieStore = cookies();
    cookieStore.delete("admin_session");
    return parseStringify({ success: true });
  } catch (err) {
    console.error("Logout error:", err);
  }
};
