"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { resetOnboarding } from "@/lib/actions/onboarding.actions";
import { Button } from "./ui/button";

export const AdminResetOnboardingButton: React.FC = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    setLoading(true);
    if (typeof window !== "undefined") {
      localStorage.removeItem("onboarding_completed");
      localStorage.removeItem("onboarding_user_id");
    }
    await resetOnboarding();
    setLoading(false);
    router.push("/");
    router.refresh();
  };

  return (
    <Button
      onClick={handleReset}
      disabled={loading}
      variant="outline"
      className="text-xs font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 py-1.5 px-3 rounded-full transition-all flex items-center gap-1"
      title="Reset First-Time Onboarding Status for Testing"
    >
      🔄 Reset Onboarding
    </Button>
  );
};
