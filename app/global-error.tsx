"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global App Router caught critical error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen w-full flex items-center justify-center bg-[#0A122E] p-6 font-sans">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl border border-white/80 text-center space-y-5">
          <div className="text-4xl">🚨</div>
          <h2 className="text-xl font-bold text-slate-800">Critical Error Encountered</h2>
          <p className="text-xs text-slate-500">
            {error?.message || "An unexpected system error occurred."}
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button
              onClick={() => reset()}
              className="bg-[#0066FF] hover:bg-blue-600 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-md transition-all"
            >
              Reset Application
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
