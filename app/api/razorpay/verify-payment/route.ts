import { NextRequest, NextResponse } from "next/server";
import { PaymentService } from "@/lib/services/payment.service";

/**
 * POST /api/razorpay/verify-payment
 * Verifies HMAC-SHA256 signature returned by Razorpay Checkout SDK.
 */
export async function POST(req: NextRequest) {
  console.log("\n--- [API ROUTE] POST /api/razorpay/verify-payment ---");

  try {
    const body = await req.json();

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      patientId,
      patientName,
      patientEmail,
      patientPhone,
      patientAddress,
      appointmentId,
      appointmentSchedule,
      doctorName,
      doctorSpecialty,
      amount,
      paymentMethod,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing mandatory fields: 'razorpay_order_id' and 'razorpay_payment_id'.",
        },
        { status: 400 }
      );
    }

    // Step 1: Verify HMAC-SHA256 signature
    const isValid = PaymentService.verifySignature({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    if (!isValid) {
      console.error("[API ERROR] Razorpay Payment Signature Verification Failed");
      return NextResponse.json(
        {
          success: false,
          error: "Invalid Razorpay payment signature. Verification failed on server.",
        },
        { status: 400 }
      );
    }

    // Step 2: Save payment transaction record
    const paymentRecord = await PaymentService.savePaymentRecord({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      patientId,
      patientName,
      patientEmail,
      patientPhone,
      patientAddress,
      appointmentId,
      appointmentSchedule,
      doctorName,
      doctorSpecialty,
      amount: Number(amount) || 1500,
      paymentMethod,
    });

    return NextResponse.json({
      success: true,
      message: "Razorpay payment verified and recorded successfully.",
      payment: paymentRecord,
    });
  } catch (error: any) {
    console.error("[API ERROR] Verify Razorpay Payment Failed:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Internal server error while verifying payment.",
      },
      { status: 500 }
    );
  }
}
