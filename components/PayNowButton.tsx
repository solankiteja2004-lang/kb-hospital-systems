"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import {
  createRazorpayOrder,
  recordFailedPayment,
  verifyRazorpayPayment,
} from "@/lib/actions/payment.actions";
import { Button } from "./ui/button";

interface PayNowButtonProps {
  amount?: number;
  appointmentId: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientAddress?: string;
  doctorName: string;
  doctorSpecialty?: string;
  appointmentSchedule?: string;
  buttonText?: string;
  className?: string;
}

// Dynamically load official Razorpay Checkout Script safely
const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && (window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export const PayNowButton: React.FC<PayNowButtonProps> = ({
  amount = 1500,
  appointmentId,
  patientId,
  patientName,
  patientEmail,
  patientPhone,
  patientAddress,
  doctorName,
  doctorSpecialty,
  appointmentSchedule,
  buttonText,
  className,
}) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  const showToast = (type: "success" | "error" | "info", text: string) => {
    console.log(`[RAZORPAY TOAST ${type.toUpperCase()}] ${text}`);
    setToastMessage({ type, text });
    setTimeout(() => {
      setToastMessage(null);
    }, 5000);
  };

  const getEffectivePatientDetails = () => {
    const nameFromStorage = typeof window !== "undefined" ? localStorage.getItem("patient_name") : null;
    const emailFromStorage = typeof window !== "undefined" ? localStorage.getItem("patient_email") : null;
    const phoneFromStorage = typeof window !== "undefined" ? localStorage.getItem("patient_phone") : null;

    const resolvedName = patientName && patientName !== "Patient" ? patientName : (nameFromStorage || "Registered Patient");
    const resolvedEmail = patientEmail || (emailFromStorage || "patient@kbhospital.com");
    const resolvedPhone = patientPhone || (phoneFromStorage || "+919876543210");

    return { resolvedName, resolvedEmail, resolvedPhone };
  };

  // Launch Official Razorpay Standard Checkout Flow
  const handlePayment = async () => {
    const { resolvedName, resolvedEmail, resolvedPhone } = getEffectivePatientDetails();
    const finalPatientName = patientName && patientName !== "Patient" ? patientName : resolvedName;
    const finalPatientEmail = patientEmail || resolvedEmail;
    const finalPatientPhone = patientPhone || resolvedPhone;

    if (!finalPatientName && !finalPatientEmail) {
      showToast("error", "Missing patient details for payment. Please complete registration.");
      return;
    }

    setLoading(true);
    setToastMessage(null);

    try {
      console.log(`\n========================================`);
      console.log(`[RAZORPAY OFFICIAL CHECKOUT INITIATING]`);
      console.log(`Patient: ${finalPatientName} (${finalPatientEmail}) | Amount: ₹${amount}`);
      console.log(`========================================\n`);

      const isScriptLoaded = await loadRazorpayScript();

      if (!isScriptLoaded) {
        console.error("[RAZORPAY ERROR] Failed to load checkout.js script");
        showToast("error", "Razorpay Payment SDK failed to load. Please check network connection.");
        setLoading(false);
        return;
      }

      // Step 1: Create Razorpay Order via Server Action
      console.log("[RAZORPAY STEP 1] Creating Razorpay order...");
      const orderData = await createRazorpayOrder({
        amount,
        appointmentId,
        patientId,
        patientName: finalPatientName,
        patientEmail: finalPatientEmail,
        patientPhone: finalPatientPhone,
        patientAddress,
        doctorName,
        doctorSpecialty,
        appointmentSchedule,
      });

      console.log("[RAZORPAY ORDER API RESPONSE]", orderData);

      if (!orderData || !orderData.id) {
        console.error("[RAZORPAY ORDER FAILED]", orderData);
        showToast("error", "Failed to initialize Razorpay order. " + (orderData?.errorNotice || ""));
        setLoading(false);
        return;
      }

      // Only run test simulation if order explicitly failed or uses placeholder dummy key
      const isTestSimulation =
        orderData.isTestSimulation ||
        !orderData.key ||
        orderData.key.includes("KBHospitalKey");

      if (isTestSimulation) {
        console.log(`[RAZORPAY TEST SIMULATION ORDER] Order ID: ${orderData.id}`);
        showToast("info", "[Test Mode] Processing Razorpay Checkout...");

        setTimeout(async () => {
          try {
            const verifyResult = await verifyRazorpayPayment({
              razorpay_order_id: orderData.id,
              razorpay_payment_id: orderData.paymentId || `pay_test_${Date.now().toString().slice(-8)}`,
              razorpay_signature: orderData.signature || "test_signature_verified",
              patientId,
              patientName: finalPatientName,
              patientEmail: finalPatientEmail,
              patientPhone: finalPatientPhone,
              patientAddress,
              appointmentId,
              appointmentSchedule,
              doctorName,
              doctorSpecialty,
              amount,
            });

            console.log("[RAZORPAY TEST PAYMENT VERIFICATION SUCCESS]", verifyResult);

            if (verifyResult && verifyResult.success) {
              showToast("success", "Razorpay Payment Successful! Redirecting...");
              const paymentId = verifyResult.payment?.$id || verifyResult.payment?.paymentId || orderData.id;
              setTimeout(() => {
                router.push(`/payments/${paymentId}/invoice`);
              }, 600);
            } else {
              console.error("[RAZORPAY VERIFICATION FAILED]", verifyResult);
              showToast("error", verifyResult?.error || "Payment verification failed.");
              setLoading(false);
            }
          } catch (verifyErr: any) {
            console.error("[RAZORPAY VERIFICATION EXCEPTION]", verifyErr);
            showToast("error", `Verification Exception: ${verifyErr?.message || "Verification failed"}`);
            setLoading(false);
          }
        }, 600);
        return;
      }

      // Step 2: Initialize Official Razorpay Standard Checkout Popup (checkout.js)
      console.log(`[RAZORPAY STEP 2] Opening official Razorpay Checkout popup with key: ${orderData.key}`);

      const options: any = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "KB Hospital Systems",
        description: `Consultation Fee for ${doctorName}`,
        image: "/assets/icons/kb-heart-logo.svg",
        order_id: orderData.id,
        prefill: {
          name: finalPatientName,
          email: finalPatientEmail,
          contact: finalPatientPhone,
        },
        theme: {
          color: "#0066FF",
        },
        handler: async (response: any) => {
          console.log("[OFFICIAL RAZORPAY CHECKOUT SUCCESS RESPONSE]", response);
          setLoading(true);
          showToast("info", "Verifying payment signature with server...");

          const verifyResult = await verifyRazorpayPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            patientId,
            patientName: finalPatientName,
            patientEmail: finalPatientEmail,
            patientPhone: finalPatientPhone,
            patientAddress,
            appointmentId,
            appointmentSchedule,
            doctorName,
            doctorSpecialty,
            amount,
          });

          if (verifyResult && verifyResult.success) {
            showToast("success", "Payment verified! Redirecting to invoice...");
            const paymentId = verifyResult.payment?.$id || verifyResult.payment?.paymentId || response.razorpay_payment_id || response.razorpay_order_id;
            setTimeout(() => {
              router.push(`/payments/${paymentId}/invoice`);
            }, 600);
          } else {
            console.error("[RAZORPAY BACKEND VERIFICATION FAILED]", verifyResult);
            showToast("error", verifyResult?.error || "Signature verification failed on backend.");
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            console.log("[RAZORPAY CHECKOUT POPUP DISMISSED BY USER]");
            setLoading(false);
            showToast("info", "Payment checkout was cancelled.");
          },
        },
      };

      console.log("[RAZORPAY CALLING rzp.open()] Launching official Razorpay popup...");
      const rzp = new (window as any).Razorpay(options);

      rzp.on("payment.failed", async function (response: any) {
        const reason = response.error?.description || response.error?.reason || "Payment authorization failed";
        console.error("[RAZORPAY PAYMENT FAILED EVENT]", response.error);

        await recordFailedPayment({
          orderId: orderData.id,
          patientId,
          patientName: finalPatientName,
          patientEmail: finalPatientEmail,
          doctorName,
          amount,
          reason,
        });

        showToast("error", `Payment Failed: ${reason}`);
        setLoading(false);
      });

      rzp.open();

    } catch (err: any) {
      console.error("[RAZORPAY CHECKOUT EXCEPTION]", err);
      showToast("error", `Checkout Error: ${err?.message || "Failed to launch Razorpay"}`);
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-3">
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div
          className={`w-full p-3 rounded-xl text-xs font-semibold flex items-center justify-between transition-all animate-in fade-in ${
            toastMessage.type === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-300"
              : toastMessage.type === "error"
              ? "bg-rose-50 text-rose-800 border border-rose-300"
              : "bg-blue-50 text-blue-800 border border-blue-300"
          }`}
        >
          <span className="flex-1 text-left">{toastMessage.text}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="text-xs opacity-70 hover:opacity-100 font-bold ml-2 shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Trigger Pay Button */}
      <Button
        onClick={handlePayment}
        disabled={loading}
        className={
          className ||
          "w-full bg-gradient-to-r from-[#0066FF] to-[#00D285] hover:opacity-95 text-white font-semibold text-xs py-3 px-6 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
        }
      >
        {loading ? (
          <div className="flex items-center gap-2">
            <Image
              src="/assets/icons/loader.svg"
              alt="loading"
              width={18}
              height={18}
              className="animate-spin"
            />
            Processing Payment...
          </div>
        ) : (
          <>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="2" y="5" width="20" height="14" rx="3" stroke="currentColor" strokeWidth="2"/>
              <line x1="2" y1="10" x2="22" y2="10" stroke="currentColor" strokeWidth="2"/>
            </svg>
            {buttonText || `Pay ₹${amount.toLocaleString("en-IN")} via Razorpay`}
          </>
        )}
      </Button>
    </div>
  );
};
