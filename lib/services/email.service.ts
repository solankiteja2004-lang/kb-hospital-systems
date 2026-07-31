"use server";

import { RESEND_API_KEY, EMAIL_FROM } from "../resend.config";
import { parseStringify } from "../utils";

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

/**
 * Send email using Resend API via HTTP POST endpoint
 */
export async function sendEmail({ to, subject, html }: SendEmailParams) {
  const apiKey = process.env.RESEND_API_KEY || RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || EMAIL_FROM;

  if (!apiKey) {
    console.warn("[RESEND SERVICE] Missing RESEND_API_KEY. Email skipped.");
    return parseStringify({ success: false, error: "Missing API key" });
  }

  // Clean recipient email or default fallback for test domain
  const recipient = to && to.includes("@") ? to : "delivered@resend.dev";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: `KB Hospital Systems <${from}>`,
        to: [recipient],
        subject: subject,
        html: html,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("[RESEND SERVICE] Error sending email:", data);
      return parseStringify({ success: false, error: data?.message || data });
    }

    console.log(`[RESEND SERVICE] Email sent successfully to ${recipient}:`, data.id);
    return parseStringify({ success: true, id: data.id });
  } catch (error: any) {
    console.error("[RESEND SERVICE] Failed to dispatch email via Resend:", error);
    return parseStringify({ success: false, error: error?.message || error });
  }
}

/**
 * 1. Send Appointment Request Confirmation Email
 */
export async function sendAppointmentConfirmationEmail({
  to,
  patientName,
  doctorName,
  schedule,
  appointmentId,
}: {
  to: string;
  patientName: string;
  doctorName: string;
  schedule: string;
  appointmentId: string;
}) {
  const subject = `🏥 Appointment Confirmation - KB Hospital Systems (#${appointmentId.slice(-6)})`;
  const html = `
    <div style="font-family: Arial, sans-serif; background-color: #f8fafc; padding: 24px; color: #1e293b;">
      <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; padding: 28px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #0066FF; margin: 0; font-size: 22px; font-weight: 800;">KB Hospital Systems</h1>
          <p style="color: #64748b; font-size: 12px; margin-top: 4px;">Smart Care. Better Health.</p>
        </div>
        <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 20px 0;" />
        <h2 style="font-size: 18px; color: #0f172a; margin-top: 0;">Hello ${patientName}, 👋</h2>
        <p style="font-size: 14px; color: #334155; line-height: 1.5;">
          Your appointment request has been successfully created and is being processed by our medical staff.
        </p>
        <div style="background-color: #f1f5f9; border-radius: 12px; padding: 16px; margin: 20px 0; font-size: 13px;">
          <p style="margin: 4px 0;"><strong>Doctor:</strong> ${doctorName}</p>
          <p style="margin: 4px 0;"><strong>Schedule:</strong> ${schedule}</p>
          <p style="margin: 4px 0;"><strong>Reference ID:</strong> <code style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">${appointmentId}</code></p>
          <p style="margin: 4px 0;"><strong>Status:</strong> <span style="color: #d97706; font-weight: bold;">Pending Confirmation</span></p>
        </div>
        <p style="font-size: 13px; color: #64748b; line-height: 1.5;">
          If you have any questions or need to make changes, please contact our hospital admin office.
        </p>
        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #f1f5f9; text-align: center; font-size: 11px; color: #94a3b8;">
          © 2025 KB Hospital Systems • Automated Email Service powered by Resend
        </div>
      </div>
    </div>
  `;

  return sendEmail({ to, subject, html });
}

/**
 * 2. Send Appointment Status Update Email (Scheduled / Cancelled)
 */
export async function sendAppointmentStatusEmail({
  to,
  patientName,
  doctorName,
  schedule,
  status,
  cancellationReason,
}: {
  to: string;
  patientName: string;
  doctorName: string;
  schedule: string;
  status: "scheduled" | "cancelled" | "pending";
  cancellationReason?: string;
}) {
  const isScheduled = status === "scheduled";
  const statusLabel = isScheduled ? "Confirmed & Scheduled" : "Cancelled";
  const statusColor = isScheduled ? "#10b981" : "#ef4444";
  const subject = `${isScheduled ? "✅" : "❌"} Appointment Update: ${statusLabel} - KB Hospital Systems`;

  const html = `
    <div style="font-family: Arial, sans-serif; background-color: #f8fafc; padding: 24px; color: #1e293b;">
      <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; padding: 28px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #0066FF; margin: 0; font-size: 22px; font-weight: 800;">KB Hospital Systems</h1>
        </div>
        <h2 style="font-size: 18px; color: #0f172a;">Dear ${patientName},</h2>
        <p style="font-size: 14px; color: #334155; line-height: 1.5;">
          The status of your appointment with <strong>${doctorName}</strong> has been updated.
        </p>
        <div style="background-color: #f8fafc; border-left: 4px solid ${statusColor}; border-radius: 8px; padding: 16px; margin: 20px 0; font-size: 13px;">
          <p style="margin: 4px 0;"><strong>Status:</strong> <span style="color: ${statusColor}; font-weight: bold;">${statusLabel}</span></p>
          <p style="margin: 4px 0;"><strong>Physician:</strong> ${doctorName}</p>
          <p style="margin: 4px 0;"><strong>Schedule:</strong> ${schedule}</p>
          ${
            cancellationReason
              ? `<p style="margin: 4px 0; color: #dc2626;"><strong>Reason:</strong> ${cancellationReason}</p>`
              : ""
          }
        </div>
        <p style="font-size: 12px; color: #94a3b8; text-align: center;">© 2025 KB Hospital Systems • Resend Integration</p>
      </div>
    </div>
  `;

  return sendEmail({ to, subject, html });
}

/**
 * 3. Send Razorpay Payment Receipt Email
 */
export async function sendPaymentReceiptEmail({
  to,
  patientName,
  doctorName,
  amount,
  paymentId,
  orderId,
}: {
  to: string;
  patientName: string;
  doctorName: string;
  amount: number;
  paymentId: string;
  orderId: string;
}) {
  const subject = `💳 Payment Receipt: ₹${amount.toLocaleString("en-IN")} - KB Hospital Systems`;
  const html = `
    <div style="font-family: Arial, sans-serif; background-color: #f8fafc; padding: 24px; color: #1e293b;">
      <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; padding: 28px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #0066FF; margin: 0; font-size: 22px; font-weight: 800;">KB Hospital Systems</h1>
          <p style="color: #10b981; font-weight: bold; font-size: 14px; margin-top: 6px;">Payment Successful ✅</p>
        </div>
        <h2 style="font-size: 16px; color: #0f172a;">Thank you, ${patientName}!</h2>
        <p style="font-size: 13px; color: #334155;">We have successfully received your payment for consultation with <strong>${doctorName}</strong>.</p>
        <div style="background-color: #f1f5f9; border-radius: 12px; padding: 16px; margin: 20px 0; font-size: 13px;">
          <p style="margin: 4px 0;"><strong>Amount Paid:</strong> ₹${amount.toLocaleString("en-IN")}</p>
          <p style="margin: 4px 0;"><strong>Razorpay Payment ID:</strong> <code style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">${paymentId}</code></p>
          <p style="margin: 4px 0;"><strong>Order ID:</strong> ${orderId}</p>
          <p style="margin: 4px 0;"><strong>Status:</strong> Paid</p>
        </div>
        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #f1f5f9; text-align: center; font-size: 11px; color: #94a3b8;">
          © 2025 KB Hospital Systems • Razorpay & Resend Integration
        </div>
      </div>
    </div>
  `;

  return sendEmail({ to, subject, html });
}
