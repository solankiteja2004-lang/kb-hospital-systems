import Image from "next/image";
import Link from "next/link";
import { getAllPayments } from "@/lib/actions/payment.actions";
import { formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function PermanentPaymentsPage() {
  const data = await getAllPayments();
  const payments: PaymentRecord[] = data?.payments || [];

  const totalSpent = payments
    .filter((p) => p.paymentStatus === "Success")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <main className="relative min-h-screen w-full flex flex-col items-center justify-start bg-[#0A122E] py-10 px-4">
      {/* Hospital Background Photo */}
      <img
        src="/assets/images/hospital_lobby.jpg"
        alt="Hospital Lobby Background"
        className="fixed inset-0 w-full h-full object-cover object-center filter blur-[0.5px] z-0 opacity-30"
      />

      {/* Soft Dark Blue Overlay */}
      <div className="fixed inset-0 bg-gradient-to-b from-[#121E48]/90 via-[#0F1B42]/95 to-[#081028]/98 z-10 backdrop-blur-[2px] pointer-events-none" />

      {/* Floating White Content Container */}
      <div className="relative z-20 w-full max-w-[960px] bg-white rounded-[32px] p-6 md:p-10 shadow-[0_25px_65px_-10px_rgba(0,0,0,0.55)] border border-white/80">
        
        {/* Top Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between border-b border-slate-100 pb-6 mb-8 gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/assets/icons/kb-heart-logo.svg"
                height={40}
                width={40}
                alt="KB Hospital Systems"
                className="h-10 w-10"
              />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Payment History & Invoices Ledger
              </h1>
              <p className="text-xs text-slate-500">
                Track appointment payments, receipts, and Razorpay billing records.
              </p>
            </div>
          </div>

          <Button
            asChild
            variant="outline"
            className="border-slate-300 text-slate-700 hover:bg-slate-50 text-xs py-2 px-4 rounded-xl"
          >
            <Link href="/">
              ← Return Home
            </Link>
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-4">
            <span className="text-[11px] font-semibold text-blue-600 uppercase tracking-wide">
              Total Amount Processed
            </span>
            <p className="text-2xl font-extrabold text-[#0066FF] mt-1">
              ₹{totalSpent.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4">
            <span className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wide">
              Completed Transactions
            </span>
            <p className="text-2xl font-extrabold text-[#00D285] mt-1">
              {payments.filter((p) => p.paymentStatus === "Success").length}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
              Total Invoices
            </span>
            <p className="text-2xl font-extrabold text-slate-800 mt-1">
              {payments.length}
            </p>
          </div>
        </div>

        {/* Payment History Table */}
        <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Date & Time</th>
                <th className="py-3.5 px-4">Patient</th>
                <th className="py-3.5 px-4">Physician</th>
                <th className="py-3.5 px-4">Razorpay Ref</th>
                <th className="py-3.5 px-4">Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No payment history recorded yet.
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment.$id} className="hover:bg-slate-50/80 transition-all">
                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      {formatDateTime(payment.createdAt).dateTime}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      {payment.patientName}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {payment.doctorName}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                      {payment.paymentId}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      ₹{payment.amount.toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          payment.paymentStatus === "Success"
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                            : payment.paymentStatus === "Pending"
                            ? "bg-amber-100 text-amber-800 border border-amber-300"
                            : "bg-rose-100 text-rose-800 border border-rose-300"
                        }`}
                      >
                        {payment.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="h-8 border-[#0066FF] text-[#0066FF] hover:bg-blue-50 text-[11px] font-semibold rounded-lg"
                      >
                        <Link href={`/payments/${payment.$id}/invoice`}>
                          View Invoice
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <p className="text-[11px] text-slate-400 text-center mt-8">© 2025 KB Hospital Systems • Permanent Ledger Route</p>
      </div>
    </main>
  );
}
