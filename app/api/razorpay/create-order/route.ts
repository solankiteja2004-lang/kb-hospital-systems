import { NextRequest, NextResponse } from "next/server";
import { PaymentService } from "@/lib/services/payment.service";

/**
 * POST /api/razorpay/create-order
 * Creates a Razorpay order for consultation fees.
 */
export async function POST(req: NextRequest) {
  console.log("\n--- [API ROUTE] POST /api/razorpay/create-order ---");

  try {
    const body = await req.json();

    const {
      amount,
      currency = "INR",
      appointmentId,
      patientId,
      patientName,
      patientEmail,
      patientPhone,
      doctorName,
      doctorSpecialty,
    } = body;

    if (!amount || !appointmentId) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields: 'amount' and 'appointmentId' are mandatory.",
        },
        { status: 400 }
      );
    }

    const orderData = await PaymentService.createOrder({
      amount: Number(amount),
      currency,
      appointmentId,
      patientId: patientId || "pat_guest",
      patientName: patientName || "Patient",
      patientEmail,
      patientPhone,
      doctorName: doctorName || "Physician",
      doctorSpecialty,
    });

    return NextResponse.json({
      success: true,
      order: orderData,
    });
  } catch (error: any) {
    console.error("[API ERROR] Create Razorpay Order Failed:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Internal server error while creating Razorpay order.",
      },
      { status: 500 }
    );
  }
}
