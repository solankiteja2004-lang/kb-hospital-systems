import Image from "next/image";
import Link from "next/link";
import { getPatient, getUser } from "@/lib/actions/patient.actions";
import { getUserAppointments } from "@/lib/actions/appointment.actions";
import { getPatientPaymentHistory } from "@/lib/actions/payment.actions";
import { TopNavbar } from "@/components/TopNavbar";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";
import StatusBadge from "@/components/StatusBadge";
import { Doctors } from "@/constants";

export const dynamic = "force-dynamic";

interface PatientDashboardProps {
  params: {
    userId: string;
  };
}

// Helper: strip leading "Dr." so we never show "Dr. Dr. ..."
const sanitizeDoctorName = (name: string | null | undefined): string => {
  if (!name) return "Dr. Arjun Sharma";
  const trimmed = name.trim();
  // If the stored name already starts with "Dr." return as-is, else add prefix
  return trimmed.startsWith("Dr.") ? trimmed : `Dr. ${trimmed}`;
};

// Helper: get first name only for welcome message
const getFirstName = (fullName: string): string => {
  return fullName.split(" ")[0] || fullName;
};

const ITEMS_PER_PAGE = 5;

export default async function PatientDashboard({
  params: { userId },
}: PatientDashboardProps) {
  const patient = await getPatient(userId);
  const user = await getUser(userId);
  const userAppointments = (await getUserAppointments(userId)) || [];
  const paymentHistory = (await getPatientPaymentHistory(userId)) || [];

  // Use the most accurate name source available
  const patientName = patient?.name || user?.name || "Registered Patient";
  const patientEmail = patient?.email || user?.email || "No email provided";
  const patientPhone = patient?.phone || user?.phone || "No phone provided";
  const welcomeFirstName = getFirstName(patientName);

  // Accurate counts derived from actual appointment data
  const totalCount = userAppointments.length;
  const scheduledCount = userAppointments.filter(
    (a: any) => a.status === "scheduled"
  ).length;
  const pendingCount = userAppointments.filter(
    (a: any) => a.status === "pending"
  ).length;
  const cancelledCount = userAppointments.filter(
    (a: any) => a.status === "cancelled"
  ).length;

  const totalSpent = paymentHistory
    .filter((p: any) => p.paymentStatus === "Success")
    .reduce((sum: number, p: any) => sum + (p.amount || 0), 0);

  // Pagination: show all pages but hide nav when only 1 page
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);
  const displayedAppointments = userAppointments.slice(0, ITEMS_PER_PAGE);

  // Primary physician — use most recent appointment's doctor, else patient record
  const primaryPhysician = sanitizeDoctorName(
    userAppointments[0]?.primaryPhysician || patient?.primaryPhysician
  );

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#0A122E]">
      <TopNavbar userId={userId} />

      <main className="relative flex-1 w-full flex flex-col items-center justify-start py-8 px-4 sm:px-6 lg:px-8">
        {/* Hospital Background Photo */}
        <img
          src="/assets/images/hospital_lobby.jpg"
          alt="Hospital Lobby Background"
          className="fixed inset-0 w-full h-full object-cover object-center filter blur-[0.5px] z-0 opacity-30 pointer-events-none"
        />

        {/* Soft Dark Blue Overlay */}
        <div className="fixed inset-0 bg-gradient-to-b from-[#121E48]/90 via-[#0F1B42]/95 to-[#081028]/98 z-10 backdrop-blur-[2px] pointer-events-none" />

        {/* Floating Main White Dashboard Container */}
        <div className="relative z-20 w-full max-w-7xl bg-white rounded-[32px] p-6 md:p-10 shadow-[0_25px_65px_-10px_rgba(0,0,0,0.55)] border border-white/80 my-4 space-y-8">

          {/* Welcome Header */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-6 border-b border-slate-100 gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Welcome back,{" "}
                  <span className="text-[#0066FF]">{welcomeFirstName}</span> 👋
                </h1>
                <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-200 whitespace-nowrap">
                  Verified Patient
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1.5">
                Manage your appointments, medical records, invoices, and profile overview.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Button
                asChild
                className="bg-gradient-to-r from-[#0066FF] to-[#00D285] hover:opacity-95 text-white text-xs font-semibold py-2.5 px-5 rounded-xl shadow-md transition-all flex items-center gap-1.5"
              >
                <Link href={`/patients/${userId}/new-appointment`}>
                  📅 Book New Appointment
                </Link>
              </Button>
            </div>
          </div>

          {/* Statistics & Widgets Grid */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Widget 1: Total Appointments */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100/60 border border-blue-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wide">
                  Total Visits
                </span>
                <span className="p-2 rounded-xl bg-blue-500/10 text-[#0066FF] text-base">
                  📅
                </span>
              </div>
              <p className="text-3xl font-extrabold text-slate-900">
                {totalCount}
              </p>
              <p className="text-[11px] text-slate-600 mt-1 font-medium">
                {scheduledCount} Scheduled · {pendingCount} Pending
              </p>
            </div>

            {/* Widget 2: Scheduled Visits */}
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/60 border border-emerald-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wide">
                  Confirmed
                </span>
                <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 text-base">
                  ✅
                </span>
              </div>
              <p className="text-3xl font-extrabold text-slate-900">
                {scheduledCount}
              </p>
              <p className="text-[11px] text-slate-600 mt-1 font-medium">
                {cancelledCount} Cancelled · {pendingCount} Awaiting
              </p>
            </div>

            {/* Widget 3: Total Spent */}
            <div className="bg-gradient-to-br from-amber-50 to-amber-100/60 border border-amber-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wide">
                  Total Paid
                </span>
                <span className="p-2 rounded-xl bg-amber-500/10 text-amber-600 text-base">
                  💳
                </span>
              </div>
              <p className="text-3xl font-extrabold text-slate-900">
                ₹{totalSpent.toLocaleString("en-IN")}
              </p>
              <p className="text-[11px] text-slate-600 mt-1 font-medium">
                {paymentHistory.length} receipt{paymentHistory.length !== 1 ? "s" : ""} recorded
              </p>
            </div>

            {/* Widget 4: Primary Physician */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100/60 border border-purple-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wide">
                  Physician
                </span>
                <span className="p-2 rounded-xl bg-purple-500/10 text-purple-600 text-base">
                  🩺
                </span>
              </div>
              <p className="text-base font-bold text-slate-900 leading-tight truncate">
                {primaryPhysician}
              </p>
              <p className="text-[11px] text-slate-600 mt-1 font-medium">
                Assigned Specialist
              </p>
            </div>
          </section>

          {/* Two-Column Main Overview Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Column 1 & 2: Recent Appointments */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Recent Appointments & Consultations
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Your scheduled, pending, and past medical appointments.
                  </p>
                </div>
                <Button
                  asChild
                  variant="outline"
                  className="text-xs border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl"
                >
                  <Link href={`/patients/${userId}/new-appointment`}>
                    + New
                  </Link>
                </Button>
              </div>

              {totalCount === 0 ? (
                <div className="bg-slate-50 border border-dashed border-slate-300 rounded-2xl p-8 text-center space-y-3">
                  <div className="text-3xl">📋</div>
                  <h3 className="text-sm font-bold text-slate-800">
                    No Appointments Found
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    You haven&apos;t scheduled any appointments yet. Click below to book your first doctor consultation.
                  </p>
                  <Button
                    asChild
                    className="bg-[#0066FF] hover:bg-[#0052CC] text-white text-xs font-semibold py-2 px-4 rounded-xl"
                  >
                    <Link href={`/patients/${userId}/new-appointment`}>
                      Book Appointment Now
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {displayedAppointments.map((apt: any) => {
                    const doctorName = sanitizeDoctorName(apt.primaryPhysician);
                    const doctorObj =
                      Doctors.find((d) => d.name === doctorName) ||
                      Doctors.find((d) =>
                        doctorName.includes(d.name.replace("Dr. ", ""))
                      ) ||
                      Doctors[0];

                    const aptStatus: Status =
                      apt.status === "scheduled" ||
                      apt.status === "pending" ||
                      apt.status === "cancelled"
                        ? apt.status
                        : "pending";
                    const isPast =
                      apt.schedule && new Date(apt.schedule) < new Date();
                    const isCancelled = aptStatus === "cancelled";

                    return (
                      <div
                        key={apt.$id}
                        className="bg-white border border-slate-200 hover:border-blue-300 hover:shadow-md rounded-2xl p-4 transition-all shadow-sm"
                      >
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                          {/* Doctor Details */}
                          <div className="flex items-center gap-3 min-w-0">
                            <Image
                              src={doctorObj?.image || "/assets/images/dr-sharma.svg"}
                              alt={doctorName}
                              width={44}
                              height={44}
                              unoptimized
                              className="size-11 rounded-full border border-slate-200 object-cover shrink-0 bg-white"
                            />
                            <div className="min-w-0">
                              <h4 className="text-sm font-bold text-slate-900 truncate">
                                {doctorName}
                              </h4>
                              <p className="text-[11px] font-medium text-slate-500 truncate">
                                {doctorObj?.specialty || "General Physician"}
                              </p>
                              <p className="text-[10px] text-slate-400 truncate">
                                {apt.reason || "General Medical Checkup"}
                              </p>
                            </div>
                          </div>

                          {/* Date, Status & Actions */}
                          <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-medium text-slate-600">
                                {apt.schedule
                                  ? formatDateTime(apt.schedule).dateTime
                                  : "Upcoming Session"}
                              </span>
                              <StatusBadge status={aptStatus} />
                            </div>

                            {/* Context-aware action buttons */}
                            <div className="flex items-center gap-1.5">
                              {/* View — always available */}
                              <Link
                                href={`/patients/${userId}/appointments/${apt.$id}`}
                                className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all border border-slate-200"
                              >
                                View
                              </Link>

                              {/* Reschedule — only if not cancelled or past */}
                              {!isCancelled && !isPast && (
                                <Link
                                  href={`/patients/${userId}/new-appointment?reschedule=${apt.$id}`}
                                  className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0066FF] transition-all border border-blue-200"
                                >
                                  Reschedule
                                </Link>
                              )}

                              {/* Cancel — only if currently scheduled or pending */}
                              {(aptStatus === "scheduled" ||
                                aptStatus === "pending") && (
                                <Link
                                  href={`/patients/${userId}/appointments/${apt.$id}?action=cancel`}
                                  className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-all border border-rose-200"
                                >
                                  Cancel
                                </Link>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Note row */}
                        {apt.note && (
                          <p className="text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-100 truncate">
                            📝 {apt.note}
                          </p>
                        )}
                      </div>
                    );
                  })}

                  {/* Pagination — hidden when only 1 page */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <p className="text-xs text-slate-500">
                        Showing {Math.min(ITEMS_PER_PAGE, totalCount)} of{" "}
                        {totalCount} appointments
                      </p>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          className="text-xs px-3 py-1.5 rounded-xl border-slate-200 text-slate-700 h-auto"
                          disabled
                        >
                          ← Prev
                        </Button>
                        <span className="text-xs font-semibold text-slate-600">
                          1 / {totalPages}
                        </span>
                        <Link
                          href={`/patients/${userId}/dashboard?page=2`}
                          className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-all"
                        >
                          Next →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Column 3: Patient Overview & Quick Actions */}
            <div className="space-y-6">
              {/* Patient Profile Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <span>👤</span> Patient Overview
                  </h3>
                  <Link
                    href={`/patients/${userId}/register`}
                    className="text-[11px] font-semibold text-[#0066FF] hover:underline"
                  >
                    Edit Profile
                  </Link>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-[11px] text-slate-500 font-medium block mb-0.5">
                      Full Name
                    </span>
                    <span className="font-semibold text-slate-900">{patientName}</span>
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-500 font-medium block mb-0.5">
                      Email Address
                    </span>
                    <span className="font-medium text-slate-800 break-all">{patientEmail}</span>
                  </div>

                  <div>
                    <span className="text-[11px] text-slate-500 font-medium block mb-0.5">
                      Phone Number
                    </span>
                    <span className="font-medium text-slate-800">{patientPhone}</span>
                  </div>

                  {patient?.identificationType && (
                    <div>
                      <span className="text-[11px] text-slate-500 font-medium block mb-0.5">
                        Identification
                      </span>
                      <span className="font-medium text-slate-800">
                        {patient.identificationType}
                        {patient.identificationNumber
                          ? ` · ${patient.identificationNumber}`
                          : ""}
                      </span>
                    </div>
                  )}

                  {/* Summary of appointment status */}
                  <div className="pt-2 border-t border-slate-200">
                    <span className="text-[11px] text-slate-500 font-medium block mb-1.5">
                      Appointment Summary
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        {scheduledCount} Scheduled
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                        {pendingCount} Pending
                      </span>
                      {cancelledCount > 0 && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                          {cancelledCount} Cancelled
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions Panel */}
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-bold text-blue-900 uppercase tracking-wide">
                  Quick Actions
                </h3>

                <div className="space-y-2">
                  <Link
                    href={`/patients/${userId}/new-appointment`}
                    className="w-full bg-white hover:bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs font-semibold text-[#0066FF] flex items-center justify-between transition-all shadow-sm"
                  >
                    <span>📅 Book New Appointment</span>
                    <span className="text-slate-400">→</span>
                  </Link>

                  <Link
                    href={`/patients/${userId}/payments`}
                    className="w-full bg-white hover:bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs font-semibold text-slate-800 flex items-center justify-between transition-all shadow-sm"
                  >
                    <span>💳 Payment History & Invoices</span>
                    <span className="text-slate-400">→</span>
                  </Link>

                  <Link
                    href={`/patients/${userId}/register`}
                    className="w-full bg-white hover:bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs font-semibold text-slate-800 flex items-center justify-between transition-all shadow-sm"
                  >
                    <span>📋 Update Medical Details</span>
                    <span className="text-slate-400">→</span>
                  </Link>

                  <Link
                    href="/?home=true"
                    className="w-full bg-white hover:bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs font-semibold text-slate-800 flex items-center justify-between transition-all shadow-sm"
                  >
                    <span>🏠 Back to Home Page</span>
                    <span className="text-slate-400">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Card Footer */}
          <div className="pt-6 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400">
            <p>© 2025 KB Hospital Systems • Patient Dashboard Portal</p>
            <Link
              href="/?home=true"
              className="text-[#0066FF] font-semibold hover:underline flex items-center gap-1"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
