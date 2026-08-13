import Image from "next/image";
import Link from "next/link";
import { getPatient, getUser } from "@/lib/actions/patient.actions";
import { getUserAppointments } from "@/lib/actions/appointment.actions";
import { getPatientPaymentHistory } from "@/lib/actions/payment.actions";
import { UserNavbar } from "@/components/UserNavbar";
import StatusBadge from "@/components/StatusBadge";
import { formatDateTime } from "@/lib/utils";
import { Doctors } from "@/constants";

export const dynamic = "force-dynamic";

interface SearchParamProps {
  params: {
    userId: string;
  };
}

const PatientHistoryPage = async ({ params: { userId } }: SearchParamProps) => {
  const patient = await getPatient(userId);
  const user = await getUser(userId);
  const appointments = (await getUserAppointments(userId)) || [];
  const payments = (await getPatientPaymentHistory(userId)) || [];

  const patientName = patient?.name || user?.name || "Registered Patient";

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#0A122E]">
      <UserNavbar userId={userId} />

      <main className="relative flex-1 w-full flex items-center justify-center overflow-x-hidden py-8 px-4">
        {/* Background Lobby Photo */}
        <img
          src="/assets/images/hospital_lobby.jpg"
          alt="Hospital Lobby Background"
          className="fixed inset-0 w-full h-full object-cover object-center filter blur-[0.5px] z-0"
        />

        {/* Soft Dark Blue Backdrop Overlay */}
        <div className="fixed inset-0 bg-gradient-to-b from-[#121E48]/75 via-[#0F1B42]/80 to-[#081028]/90 z-10 backdrop-blur-[1px] pointer-events-none" />

        {/* Main Floating Container */}
        <div className="relative z-20 w-full max-w-6xl bg-white rounded-[32px] p-6 md:p-10 shadow-[0_25px_65px_-10px_rgba(0,0,0,0.55)] border border-white/80 my-4 space-y-8">
          
          {/* Header */}
          <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0066FF] mb-1">
                <span>📋 Patient Portal</span>
                <span>•</span>
                <span>Appwrite Real-Time Records</span>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {patientName}&apos;s History
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                View your complete appointment schedule and Razorpay payment receipts.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href={`/patients/${userId}/new-appointment`}
                className="bg-gradient-to-r from-[#0066FF] to-[#00D285] text-white text-xs font-bold px-4 py-2 rounded-full shadow-sm hover:opacity-95 transition-all flex items-center gap-1.5"
              >
                + Book New Appointment
              </Link>
            </div>
          </header>

          {/* SECTION 1: APPOINTMENT HISTORY */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-blue-50 text-[#0066FF] text-sm">📅</span>
                Appointment History ({appointments.length})
              </h2>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white text-xs font-bold">
                    <th className="py-3.5 px-4 rounded-tl-xl">#</th>
                    <th className="py-3.5 px-4">Doctor</th>
                    <th className="py-3.5 px-4">Schedule</th>
                    <th className="py-3.5 px-4">Reason / Notes</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 rounded-tr-xl text-right">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {appointments.length > 0 ? (
                    appointments.map((apt: any, index: number) => {
                      const cleanDocName = (apt.primaryPhysician || "").replace(/^Dr\.\s*/i, "").trim();
                      const doctor = Doctors.find(
                        (d) => d.name.replace(/^Dr\.\s*/i, "").trim() === cleanDocName
                      ) || Doctors[0];

                      const isPaid = apt.paymentStatus === "Paid";

                      return (
                        <tr key={apt.$id || index} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-4 px-4 font-bold text-slate-800">{index + 1}</td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2.5">
                              <Image
                                src={doctor.image}
                                alt={doctor.name}
                                width={32}
                                height={32}
                                className="size-8 rounded-full border border-slate-200"
                              />
                              <div>
                                <p className="font-bold text-slate-900">{doctor.name}</p>
                                <p className="text-[10px] text-slate-400">{doctor.specialty}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 font-semibold text-slate-700">
                            {apt.schedule ? formatDateTime(apt.schedule).dateTime : "Scheduled"}
                          </td>
                          <td className="py-4 px-4 text-slate-600 max-w-[200px] truncate">
                            {apt.reason || apt.note || "General Consultation"}
                          </td>
                          <td className="py-4 px-4">
                            <StatusBadge status={apt.status || "scheduled"} />
                          </td>
                          <td className="py-4 px-4 text-right">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                isPaid
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                  : "bg-amber-50 text-amber-700 border border-amber-200"
                              }`}
                            >
                              {isPaid ? "✓ Paid" : "⏳ Pending Payment"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No appointments found. Book your first appointment to see history records.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* SECTION 2: PAYMENT HISTORY & INVOICES */}
          <section className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-sm">💳</span>
                Payment History & Invoices ({payments.length})
              </h2>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white text-xs font-bold">
                    <th className="py-3.5 px-4 rounded-tl-xl">Payment ID</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-4">Amount</th>
                    <th className="py-3.5 px-4">Method</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 rounded-tr-xl text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {payments.length > 0 ? (
                    payments.map((pay: any, index: number) => {
                      const isSuccess = pay.paymentStatus === "Success";
                      const payId = pay.paymentId || pay.$id || `pay_${index}`;

                      return (
                        <tr key={payId} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-4 px-4 font-mono font-bold text-slate-800">{payId}</td>
                          <td className="py-4 px-4 font-semibold text-slate-700">
                            {pay.createdAt ? formatDateTime(pay.createdAt).dateTime : "Recent"}
                          </td>
                          <td className="py-4 px-4 font-extrabold text-slate-900">
                            ₹{(pay.amount || 1500).toLocaleString("en-IN")}
                          </td>
                          <td className="py-4 px-4 font-medium text-slate-600">
                            {pay.paymentMethod || "Razorpay Checkout"}
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                isSuccess
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-rose-100 text-rose-800"
                              }`}
                            >
                              {isSuccess ? "Success" : "Failed"}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-right">
                            <Link
                              href={`/patients/${userId}/payments/${payId}/invoice`}
                              target="_blank"
                              className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-[#0066FF] border border-blue-200 font-bold px-3 py-1.5 rounded-xl transition-all shadow-sm"
                            >
                              📥 Download Invoice
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No payment receipts found. Payments will appear here after booking appointments.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Card Footer */}
          <div className="pt-6 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400">
            <p>© 2025 KB Hospital Systems • Connected to Appwrite Cloud</p>
            <Link href="/?home=true" className="text-[#0066FF] font-semibold hover:underline flex items-center gap-1">
              ← Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default PatientHistoryPage;
