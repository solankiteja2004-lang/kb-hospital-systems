"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { resetOnboarding } from "@/lib/actions/onboarding.actions";
import { logoutAdmin } from "@/lib/actions/admin.actions";

interface TopNavbarProps {
  userId?: string;
  isAdmin?: boolean;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  userId: propUserId,
  isAdmin = false,
}) => {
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
      localStorage.removeItem("accessKey");
    }
    await resetOnboarding();
    await logoutAdmin();
    router.push("/?home=true");
    router.refresh();
  };

  const navLinks = isAdmin
    ? [
        { label: "Home", href: "/?home=true" },
        { label: "Admin Dashboard", href: "/admin" },
      ]
    : [
        { label: "Home", href: "/?home=true" },
        { label: "Register Patient", href: `/patients/${targetUserId}/register` },
        { label: "Book Appointment", href: `/patients/${targetUserId}/new-appointment` },
        { label: "History", href: `/patients/${targetUserId}/history` },
      ];

  const checkIsActive = (href: string) => {
    if (href === "/?home=true") {
      return pathname === "/";
    }
    if (href.includes("/dashboard") || href === "/admin") {
      return pathname.endsWith("/dashboard") || pathname === "/admin";
    }
    if (href.includes("/new-appointment")) {
      return pathname.includes("/new-appointment");
    }
    if (href.includes("/register")) {
      return pathname.endsWith("/register");
    }
    if (href.includes("/history")) {
      return pathname.includes("/history");
    }
    return pathname === href;
  };

  return (
    <nav className="w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        {/* Brand Logo & Name */}
        <Link href="/?home=true" className="flex items-center gap-2.5 group">
          <Image
            src="/assets/icons/kb-heart-logo.svg"
            height={36}
            width={36}
            alt="KB Hospital Systems"
            className="h-9 w-9 transition-transform group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="text-lg font-extrabold text-slate-800 tracking-tight leading-tight">
              <span className="text-[#0066FF]">KB</span> Hospital Systems
            </span>
            <span className="text-[10px] font-medium text-slate-500 -mt-0.5 hidden sm:inline-block">
              Smart Care. Better Health.
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-1 xl:gap-2">
          {navLinks.map((link) => {
            const isActive = checkIsActive(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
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

        {/* Right Actions: Persistent Home Button & Logout */}
        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href="/?home=true"
            className="text-xs font-semibold bg-blue-50 text-[#0066FF] hover:bg-blue-100 border border-blue-200 py-1.5 px-3.5 rounded-full transition-all flex items-center gap-1.5 shadow-sm"
            title="Return to Home Page"
          >
            🏠 Home
          </Link>
          <button
            onClick={handleLogout}
            className="text-xs font-semibold bg-slate-50 text-slate-700 hover:bg-rose-50 hover:text-rose-600 border border-slate-200 hover:border-rose-200 py-1.5 px-3.5 rounded-full transition-all flex items-center gap-1.5"
            title="Log Out & Reset Session"
          >
            <svg
              width="14"
              height="14"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            Logout
          </button>
        </div>

        {/* Mobile Hamburger Button & Home */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/?home=true"
            className="text-xs font-semibold bg-blue-50 text-[#0066FF] px-2.5 py-1 rounded-full border border-blue-200"
          >
            🏠 Home
          </Link>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 focus:outline-none"
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {menuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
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
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <button
              onClick={() => {
                setMenuOpen(false);
                handleLogout();
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
            >
              <svg
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
