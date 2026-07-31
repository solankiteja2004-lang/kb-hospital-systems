"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { verifyAdminPasskeyServer } from "@/lib/actions/admin.actions";
import { decryptKey, encryptKey } from "@/lib/utils";

export const PasskeyModal = () => {
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(true);
  const [passkey, setPasskey] = useState("");
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);

  const encryptedKey =
    typeof window !== "undefined"
      ? window.localStorage.getItem("accessKey")
      : null;

  useEffect(() => {
    const accessKey = encryptedKey && decryptKey(encryptedKey);
    const targetPasskey = (process.env.NEXT_PUBLIC_ADMIN_PASSKEY || "111111").toString();

    if (path) {
      if (accessKey === targetPasskey) {
        setOpen(false);
        router.push("/admin");
      } else {
        setOpen(true);
      }
    }
  }, [encryptedKey, path, router]);

  const closeModal = () => {
    setOpen(false);
    router.push("/");
  };

  const validatePasskey = async (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => {
    e.preventDefault();
    setIsVerifying(true);
    setError("");

    try {
      // 1. Verify passkey securely on the server
      const result = await verifyAdminPasskeyServer(passkey);

      if (result && result.success) {
        if (rememberMe) {
          const encryptedKey = encryptKey(passkey);
          localStorage.setItem("accessKey", encryptedKey);
        }
        setOpen(false);
        router.push("/admin");
      } else {
        setError(result?.error || "Invalid passkey. Default passkey is 111111.");
      }
    } catch (err) {
      setError("An error occurred verifying passkey.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 max-w-md shadow-2xl space-y-5 outline-none z-50">
        <AlertDialogHeader className="space-y-2">
          <AlertDialogTitle className="flex items-center justify-between text-lg font-bold text-slate-800">
            <span>Admin Authentication</span>
            <button
              onClick={() => closeModal()}
              className="p-1 rounded-full hover:bg-slate-100 transition-colors"
            >
              <Image
                src="/assets/icons/close.svg"
                alt="close"
                width={18}
                height={18}
                className="opacity-60 filter invert"
              />
            </button>
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs text-slate-500">
            Enter your secure admin passkey to continue (Default Passkey: 111111).
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4">
          <InputOTP
            maxLength={6}
            value={passkey}
            onChange={(value) => setPasskey(value)}
          >
            <InputOTPGroup className="w-full flex justify-between gap-2">
              <InputOTPSlot className="h-12 w-12 text-lg font-bold text-slate-800 border border-slate-200 rounded-xl bg-slate-50 flex items-center justify-center focus:border-[#0066FF] focus:bg-white" index={0} />
              <InputOTPSlot className="h-12 w-12 text-lg font-bold text-slate-800 border border-slate-200 rounded-xl bg-slate-50 flex items-center justify-center focus:border-[#0066FF] focus:bg-white" index={1} />
              <InputOTPSlot className="h-12 w-12 text-lg font-bold text-slate-800 border border-slate-200 rounded-xl bg-slate-50 flex items-center justify-center focus:border-[#0066FF] focus:bg-white" index={2} />
              <InputOTPSlot className="h-12 w-12 text-lg font-bold text-slate-800 border border-slate-200 rounded-xl bg-slate-50 flex items-center justify-center focus:border-[#0066FF] focus:bg-white" index={3} />
              <InputOTPSlot className="h-12 w-12 text-lg font-bold text-slate-800 border border-slate-200 rounded-xl bg-slate-50 flex items-center justify-center focus:border-[#0066FF] focus:bg-white" index={4} />
              <InputOTPSlot className="h-12 w-12 text-lg font-bold text-slate-800 border border-slate-200 rounded-xl bg-slate-50 flex items-center justify-center focus:border-[#0066FF] focus:bg-white" index={5} />
            </InputOTPGroup>
          </InputOTP>

          <div className="flex items-center justify-between text-xs text-slate-600">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-[#0066FF] focus:ring-[#0066FF]"
              />
              Remember me
            </label>
          </div>

          {error && (
            <p className="text-xs text-red-500 font-medium text-center">
              {error}
            </p>
          )}
        </div>

        <AlertDialogFooter className="flex flex-row items-center gap-3">
          <button
            type="button"
            onClick={() => closeModal()}
            className="flex-1 py-3 px-4 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold transition-all"
          >
            Cancel
          </button>

          <AlertDialogAction
            onClick={(e) => validatePasskey(e)}
            disabled={isVerifying}
            className="flex-1 bg-gradient-to-r from-[#0066FF] to-[#00D285] hover:opacity-95 text-white font-semibold text-xs py-3 rounded-xl shadow-md transition-all"
          >
            {isVerifying ? "Verifying..." : "Continue"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
