"use client";

import { useRouter } from "next/navigation";
import React from "react";
import { logoutAdmin } from "@/lib/actions/admin.actions";
import { Button } from "./ui/button";

export const AdminLogoutButton: React.FC = () => {
  const router = useRouter();

  const handleLogout = async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessKey");
    }
    await logoutAdmin();
    router.push("/");
    router.refresh();
  };

  return (
    <Button
      onClick={handleLogout}
      variant="outline"
      className="border-slate-300 text-slate-700 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 text-xs py-1.5 px-3 rounded-full transition-all flex items-center gap-1.5"
    >
      <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
      </svg>
      Logout
    </Button>
  );
};
