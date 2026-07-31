"use server";

import { cookies } from "next/headers";
import { parseStringify } from "../utils";

/**
 * 1. MARK ONBOARDING AS COMPLETED
 * Sets http-accessible cookies so Middleware and Server Components
 * can immediately skip first-time setup on app startup.
 */
export const setOnboardingComplete = async (userId: string) => {
  try {
    const cookieStore = cookies();
    cookieStore.set("onboarding_completed", "true", {
      path: "/",
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 365, // 1 year persistence
      sameSite: "lax",
    });
    cookieStore.set("onboarding_user_id", userId, {
      path: "/",
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });

    console.log(`[ONBOARDING SERVICE] Marked onboarding completed for user ${userId}`);
    return parseStringify({ success: true, userId });
  } catch (error: any) {
    console.error("[ONBOARDING SERVICE] Error completing onboarding:", error);
    return parseStringify({ success: false, error: error?.message });
  }
};

/**
 * 2. GET CURRENT ONBOARDING STATUS
 */
export const getOnboardingStatus = async () => {
  try {
    const cookieStore = cookies();
    const isCompleted = cookieStore.get("onboarding_completed")?.value === "true";
    const userId = cookieStore.get("onboarding_user_id")?.value || null;
    return parseStringify({ isCompleted, userId });
  } catch (error) {
    return parseStringify({ isCompleted: false, userId: null });
  }
};

/**
 * 3. RESET ONBOARDING STATUS (ADMIN OR DATA CLEAR)
 */
export const resetOnboarding = async () => {
  try {
    const cookieStore = cookies();
    cookieStore.delete("onboarding_completed");
    cookieStore.delete("onboarding_user_id");
    console.log("[ONBOARDING SERVICE] Onboarding status reset by admin.");
    return parseStringify({ success: true });
  } catch (error: any) {
    console.error("[ONBOARDING SERVICE] Error resetting onboarding:", error);
    return parseStringify({ success: false, error: error?.message });
  }
};
