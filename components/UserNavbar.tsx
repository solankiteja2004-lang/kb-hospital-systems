"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { resetOnboarding } from "@/lib/actions/onboarding.actions";

interface UserNavbarProps {
  userId?: string;
}

export const UserNavbar: React.FC<UserNavbarProps> = ({ userId: propUserId }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [activeUserId, setActiveUserId] = useState<string>(propUserId || "");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!activeUserId && typeof window !== "undefined") {
      const storedUserId = localStorage.getItem("onboarding_user_id");
      if (storedUserId) {
        setActiveUserId(storedUserId);
      }
    }
  }, [activeUserId]);

  const targetUserId = activeUserId || "usr_guest";

  const handleLogout = async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("onboarding_completed");
      localStorage.removeItem("onboarding_user_id");
    }
    await resetOnboarding();
    router.push("/?home=true");
    router.refresh();
  };

  const navLinks = [
    { label: "Home", href: "/?home=true" },
    { label: "Book Appointment", href: `/patients/${targetUserId}/new-appointment` },
    { label: "Patient History", href: `/patients/${targetUserId}/history` },
    { label: "Register Patient", href: `/patients/${targetUserId}/register` },
  ];

  const checkIsActive = (href: string) => {
    if (href === "/?home=true") return pathname === "/";
    if (href.includes("/new-appointment")) return pathname.includes("/new-appointment");
    if (href.includes("/history")) return pathname.includes("/history");
    if (href.includes("/register")) return pathname.endsWith("/register");
    return pathname === href;
  };

  return (
    <nav className="w-full bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        {/* Brand Logo & Name */}
        <Link href={`/patients/${targetUserId}/history`} className="flex items-center gap-2.5 group">
          <Image
            src="/assets/icons/kb-heart-logo.svg"
            height={36}
            width={36}
            alt="KB Hospital Systems User Portal"
            className="h-9 w-9 transition-transform group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="text-lg font-extrabold text-slate-800 tracking-tight leading-tight">
              <span className="text-[#0066FF]">KB</span> Patient Portal
            </span>
            <span className="text-[10px] font-semibold text-emerald-600 -mt-0.5">
              Verified Patient Workspace
            </span>
          </div>
        </Link>

        {/* Desktop User Navigation */}
        <div className="hidden lg:flex items-center gap-1 xl:gap-2">
          {navLinks.map((link) => {
            const isActive = checkIsActive(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isActive
                    ? "bg-[#0066FF] text-white shadow-sm"
                    : "text-slate-600 hover:text-[#0066FF] hover:bg-blue-50/80"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* User Portal Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href="/?home=true"
            className="text-xs font-semibold bg-blue-50 text-[#0066FF] hover:bg-blue-100 border border-blue-200 py-1.5 px-3.5 rounded-full transition-all shadow-sm"
          >
            🏠 Home
          </Link>
          <button
            onClick={handleLogout}
            className="text-xs font-semibold bg-slate-50 text-slate-700 hover:bg-rose-50 hover:text-rose-600 border border-slate-200 py-1.5 px-3.5 rounded-full transition-all"
          >
            Logout
          </button>
        </div>

        {/* Mobile Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-2 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#0066FF]"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
};
