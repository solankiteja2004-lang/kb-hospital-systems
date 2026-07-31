"use client";

import React from "react";
import { Button } from "./ui/button";

export const PrintInvoiceButton: React.FC = () => {
  return (
    <Button
      onClick={() => {
        if (typeof window !== "undefined") {
          window.print();
        }
      }}
      className="w-full sm:w-auto bg-[#0066FF] hover:bg-[#0052CC] text-white font-semibold text-xs py-2.5 px-5 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
    >
      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4H7v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
      </svg>
      Download / Print Invoice
    </Button>
  );
};
