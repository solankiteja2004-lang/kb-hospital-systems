"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useState } from "react";
import { logoutAdmin } from "@/lib/actions/admin.actions";
import { AdminResetOnboardingButton } from "@/components/AdminResetOnboardingButton";

export const AdminNavbar: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleAdminLogout = async () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessKey");
    }
    await logoutAdmin();
    router.push("/admin/login");
    router.refresh();
  };

  const navLinks = [
    { label: "Admin Overview", href: "/admin" },
    { label: "Payments & Revenue", href: "/admin/payments" },
  ];

  const checkIsActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin" || pathname === "/admin/dashboard";
    return pathname.startsWith(href);
  };

  return (
    <nav className="w-full bg-slate-900 border-b border-slate-800 sticky top-0 z-50 shadow-md text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        {/* Brand Logo & Name */}
        <Link href="/admin" className="flex items-center gap-2.5 group">
          <Image
            src="/assets/icons/kb-heart-logo.svg"
            height={36}
            width={36}
            alt="KB Hospital Admin Panel"
            className="h-9 w-9 filter brightness-125 transition-transform group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="text-lg font-extrabold text-white tracking-tight leading-tight flex items-center gap-1.5">
              <span className="text-[#0066FF]">KB</span> Admin Panel
              <span className="text-[10px] font-bold bg-blue-500/20 text-[#79B5EC] border border-blue-400/30 px-2 py-0.5 rounded-full">
                Management
              </span>
            </span>
            <span className="text-[10px] font-medium text-slate-400 -mt-0.5">
              Hospital Operations & Revenue Dashboard
            </span>
          </div>
        </Link>

        {/* Desktop Admin Navigation */}
        <div className="hidden lg:flex items-center gap-2">
          {navLinks.map((link) => {
            const isActive = checkIsActive(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isActive
                    ? "bg-[#0066FF] text-white shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Admin Actions */}
        <div className="hidden md:flex items-center gap-3">
          <AdminResetOnboardingButton />
          <button
            onClick={handleAdminLogout}
            className="text-xs font-bold bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 px-3.5 py-1.5 rounded-full transition-all"
          >
            Logout Admin
          </button>
        </div>

        {/* Mobile Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-2 rounded-lg text-slate-300 hover:bg-slate-800"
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
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-4 space-y-2 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
            <button
              onClick={() => {
                setMenuOpen(false);
                handleAdminLogout();
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-rose-400 hover:bg-rose-500/10"
            >
              Logout Admin
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
