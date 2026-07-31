import Image from "next/image";
import Link from "next/link";
import { getPaymentById } from "@/lib/actions/payment.actions";
import { formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PrintInvoiceButton } from "@/components/PrintInvoiceButton";

export const dynamic = "force-dynamic";

interface InvoicePageProps {
  params: {
    paymentId: string;
  };
}

export default async function PermanentPaymentInvoicePage({
  params: { paymentId },
}: InvoicePageProps) {
  const payment: PaymentRecord | null = await getPaymentById(paymentId);

  if (!payment) {
    return (
      <main className="relative min-h-screen w-full flex flex-col items-center justify-center bg-[#0A122E] py-10 px-4">
        <div className="relative z-20 w-full max-w-md bg-white rounded-[32px] p-8 shadow-2xl text-center space-y-4">
          <h1 className="text-xl font-bold text-slate-800">Invoice Record Not Found</h1>
          <p className="text-xs text-slate-500">
            No transaction payment record found matching ID &quot;{paymentId}&quot;.
          </p>
          <Button asChild className="bg-[#0066FF] text-white text-xs px-4 py-2 rounded-xl">
            <Link href="/payments">Return to Payment History</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen w-full flex flex-col items-center justify-center bg-[#0A122E] py-10 px-4">
      {/* Hospital Background Photo */}
      <img
        src="/assets/images/hospital_lobby.jpg"
        alt="Hospital Lobby Background"
        className="fixed inset-0 w-full h-full object-cover object-center filter blur-[0.5px] z-0 opacity-40"
      />

      {/* Soft Dark Blue Overlay */}
      <div className="fixed inset-0 bg-gradient-to-b from-[#121E48]/85 via-[#0F1B42]/90 to-[#081028]/95 z-10 backdrop-blur-[2px] pointer-events-none" />

      {/* Floating White Invoice Card */}
      <div className="relative z-20 w-full max-w-[680px] bg-white rounded-[32px] p-8 md:p-12 shadow-[0_25px_65px_-10px_rgba(0,0,0,0.55)] border border-white/80 print:p-0 print:shadow-none print:border-none print:rounded-none">
        
        {/* Header Branding */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-6 mb-6">
          <div className="flex items-center gap-3">
            <Image
              src="/assets/icons/kb-heart-logo.svg"
              height={42}
              width={42}
              alt="KB Hospital Systems"
              className="h-10 w-10"
            />
            <div>
              <span className="text-xl font-extrabold text-slate-800 tracking-tight block">
                <span className="text-[#0066FF]">KB</span> Hospital Systems
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                Official Payment Invoice & Tax Receipt
              </span>
            </div>
          </div>

          <div className="text-right">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#00D285]/15 text-[#008A57] border border-[#00D285]/30">
              ✓ PAYMENT SUCCESSFUL
            </span>
            <span className="text-[11px] text-slate-400 block mt-1">
              Receipt #{payment.$id}
            </span>
          </div>
        </div>

        {/* Invoice Metadata Grid */}
        <div className="grid grid-cols-2 gap-6 bg-slate-50 border border-slate-200/80 rounded-2xl p-5 mb-6 text-xs text-slate-700">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Patient Details
            </span>
            <p className="font-bold text-slate-900 text-sm">{payment.patientName}</p>
            <p className="text-slate-600">{payment.patientEmail}</p>
            <p className="text-slate-600">{payment.patientPhone}</p>
            <p className="text-slate-500 mt-1 font-medium">📍 {payment.patientAddress || "India"}</p>
          </div>

          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Physician & Session
            </span>
            <p className="font-bold text-slate-900 text-sm">{payment.doctorName}</p>
            <p className="text-[#0066FF] font-semibold text-[11px]">{payment.doctorSpecialty || "Specialist Physician"}</p>
            <p className="text-slate-500 mt-1">Appt Ref: <span className="font-mono text-slate-700">{payment.appointmentId}</span></p>
            <p className="text-slate-500">📅 {payment.appointmentSchedule || formatDateTime(payment.createdAt).dateTime}</p>
          </div>
        </div>

        {/* Payment Transaction Details Table */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden mb-6">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/80 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Razorpay Payment ID</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4 text-right">Amount Paid</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="py-3.5 px-4 font-semibold text-slate-900">
                  Doctor Consultation & Clinical Session Fee
                </td>
                <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600 font-semibold">
                  {payment.paymentId}
                </td>
                <td className="py-3.5 px-4 font-medium text-slate-600">
                  {payment.paymentMethod}
                </td>
                <td className="py-3.5 px-4 font-bold text-right text-slate-900 text-sm">
                  ₹{payment.amount.toLocaleString("en-IN")}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 flex justify-between items-center text-xs">
            <div className="text-slate-500 font-medium">
              Order ID: <span className="font-mono text-slate-700 font-semibold">{payment.orderId}</span>
            </div>
            <div className="text-right">
              <span className="text-slate-500 mr-2">Total Paid:</span>
              <span className="text-base font-extrabold text-[#0066FF]">
                ₹{payment.amount.toLocaleString("en-IN")} INR
              </span>
            </div>
          </div>
        </div>

        {/* Automated Email Notice */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 mb-6 flex items-center gap-3 text-xs text-emerald-800">
          <svg className="size-5 shrink-0 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <div>
            <p className="font-bold">Payment Receipt Emailed!</p>
            <p className="text-[11px] text-emerald-700">Official receipt dispatched to <span className="font-semibold">{payment.patientEmail}</span>.</p>
          </div>
        </div>

        {/* Print / Download CTA Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
          <Button
            asChild
            variant="outline"
            className="w-full sm:w-auto border-slate-300 text-slate-700 hover:bg-slate-50 text-xs py-2.5 px-5 rounded-xl"
          >
            <Link href="/payments">
              ← Payment History Ledger
            </Link>
          </Button>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <PrintInvoiceButton />
          </div>
        </div>

        {/* Footer */}
        <p className="text-[11px] text-slate-400 text-center mt-6">© 2025 KB Hospital Systems • Verified Patient Receipt</p>
      </div>
    </main>
  );
}
