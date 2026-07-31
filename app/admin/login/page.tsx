"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { verifyAdminPasskeyServer } from "@/lib/actions/admin.actions";
import { encryptKey } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function AdminLoginPage() {
  const router = useRouter();
  const [passkey, setPasskey] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passkey.trim()) {
      setError("Please enter the admin passkey.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const result = await verifyAdminPasskeyServer(passkey);

      if (result && result.success) {
        if (rememberMe && typeof window !== "undefined") {
          const encryptedKey = encryptKey(passkey);
          localStorage.setItem("accessKey", encryptedKey);
        }
        router.push("/admin");
        router.refresh();
      } else {
        setError(result?.error || "Invalid admin passkey. (Default: 111111)");
      }
    } catch (err: any) {
      setError("Server authentication error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative min-h-screen w-full flex items-center justify-center bg-[#0A122E] py-10 px-4">
      {/* Background Photo & Dark Blue Overlay */}
      <img
        src="/assets/images/hospital_lobby.jpg"
        alt="Hospital Lobby Background"
        className="fixed inset-0 w-full h-full object-cover object-center filter blur-[0.5px] z-0 opacity-40"
      />
      <div className="fixed inset-0 bg-gradient-to-b from-[#121E48]/85 via-[#0F1B42]/90 to-[#081028]/95 z-10 backdrop-blur-[2px] pointer-events-none" />

      {/* Floating Login Card */}
      <div className="relative z-20 w-full max-w-[420px] bg-white rounded-[32px] p-8 shadow-[0_25px_65px_-10px_rgba(0,0,0,0.55)] border border-white/80">
        
        {/* Header Branding */}
        <div className="flex flex-col items-center text-center mb-6 space-y-2">
          <Image
            src="/assets/icons/kb-heart-logo.svg"
            height={44}
            width={44}
            alt="KB Hospital Logo"
            className="h-11 w-11"
          />
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            <span className="text-[#0066FF]">KB</span> Hospital Admin
          </h1>
          <p className="text-xs font-semibold text-slate-700 uppercase tracking-wider bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            Admin Authentication
          </p>
          <p className="text-xs text-slate-500">
            Enter your secure admin passkey to continue.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">
              Admin Passkey
            </label>
            <div className="relative flex items-center">
              <input
                type={showPassword ? "text" : "password"}
                value={passkey}
                onChange={(e) => setPasskey(e.target.value)}
                placeholder="Enter 6-digit passkey (e.g. 111111)"
                className="w-full h-11 px-4 pr-10 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0066FF] focus:outline-none text-slate-800 font-mono tracking-wider"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-slate-400 hover:text-slate-600 transition-colors p-1"
              >
                {showPassword ? (
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a10.025 10.025 0 013.98.835c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l18 18" />
                  </svg>
                ) : (
                  <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-[#0066FF] focus:ring-[#0066FF]"
              />
              Remember session
            </label>
            <span className="text-[11px] text-slate-400">Default: 111111</span>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-700 text-center font-medium">
              {error}
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <Button
              asChild
              type="button"
              variant="outline"
              className="flex-1 py-3 border-slate-300 text-slate-700 hover:bg-slate-50 text-xs rounded-xl"
            >
              <Link href="/">Cancel</Link>
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-gradient-to-r from-[#0066FF] to-[#00D285] hover:opacity-95 text-white font-semibold text-xs py-3 rounded-xl shadow-md transition-all"
            >
              {isSubmitting ? "Authenticating..." : "Continue →"}
            </Button>
          </div>
        </form>

        <p className="text-[11px] text-slate-400 text-center mt-6">© 2025 KB Hospital Systems • Secure Admin Gate</p>
      </div>
    </main>
  );
}
