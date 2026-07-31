import Image from "next/image";
import Link from "next/link";

import StatCard from "@/components/StatCard";
import { columns } from "@/components/table/columns";
import { DataTable } from "@/components/table/DataTable";
import { getRecentAppointmentList } from "@/lib/actions/appointment.actions";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";
import { AdminResetOnboardingButton } from "@/components/AdminResetOnboardingButton";
import { AdminNavbar } from "@/components/AdminNavbar";

export const dynamic = "force-dynamic";

const AdminPage = async () => {
  const appointments = (await getRecentAppointmentList()) || {
    scheduledCount: 0,
    pendingCount: 0,
    cancelledCount: 0,
    documents: [],
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#0A122E]">
      <AdminNavbar />
      <main className="relative flex-1 w-full flex items-center justify-center overflow-x-hidden py-8 px-4">
        {/* Hospital Background Photo */}
        <img
          src="/assets/images/hospital_lobby.jpg"
          alt="Hospital Lobby Background"
          className="fixed inset-0 w-full h-full object-cover object-center filter blur-[0.5px] z-0"
        />

        {/* Soft Dark Blue Overlay */}
        <div className="fixed inset-0 bg-gradient-to-b from-[#121E48]/75 via-[#0F1B42]/80 to-[#081028]/90 z-10 backdrop-blur-[1px] pointer-events-none" />

        {/* Floating White Admin Container */}
        <div className="relative z-20 w-full max-w-7xl bg-white rounded-[32px] p-6 md:p-10 shadow-[0_25px_65px_-10px_rgba(0,0,0,0.55)] border border-white/80 my-4 space-y-8">
          {/* Header */}
          <header className="flex items-center justify-between pb-6 border-b border-slate-100">
            <Link href="/?home=true" className="flex items-center gap-3 cursor-pointer">
              <Image
                src="/assets/icons/kb-heart-logo.svg"
                height={36}
                width={36}
                alt="KB Hospital Systems"
                className="h-9 w-9"
              />
              <span className="text-xl font-extrabold text-slate-800 tracking-tight">
                <span className="text-[#0066FF]">KB</span> Hospital Systems
              </span>
            </Link>

            <div className="flex items-center gap-3">
              <Link
                href="/?home=true"
                className="text-xs font-semibold bg-blue-50 text-[#0066FF] hover:bg-blue-100 px-3 py-1.5 rounded-full border border-blue-200 transition-all flex items-center gap-1"
              >
                🏠 Back to Home
              </Link>
              <Link
                href="/admin/payments"
                className="text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-3 py-1.5 rounded-full border border-emerald-200 transition-all flex items-center gap-1.5"
              >
                💳 Payments & Revenue Dashboard
              </Link>
              <span className="text-xs font-semibold bg-blue-50 text-[#0066FF] px-3 py-1.5 rounded-full border border-blue-100">
                Admin Dashboard
              </span>
              <AdminResetOnboardingButton />
              <AdminLogoutButton />
            </div>
          </header>

          {/* Welcome Section */}
          <section className="space-y-1">
            <h1 className="text-2xl font-bold text-slate-900">Welcome 👋</h1>
            <p className="text-xs text-slate-500">
              Start the day managing patient appointments and schedules.
            </p>
          </section>

          {/* Stat Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <StatCard
              type="appointments"
              count={appointments.scheduledCount}
              label="Scheduled appointments"
              icon="/assets/icons/appointments.svg"
            />
            <StatCard
              type="pending"
              count={appointments.pendingCount}
              label="Pending appointments"
              icon="/assets/icons/pending.svg"
            />
            <StatCard
              type="cancelled"
              count={appointments.cancelledCount}
              label="Cancelled appointments"
              icon="/assets/icons/cancelled.svg"
            />
          </section>

          {/* Data Table */}
          <DataTable columns={columns} data={appointments.documents} />

          {/* Card Footer */}
          <div className="pt-6 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400">
            <p>© 2025 KB Hospital Systems</p>
            <Link href="/?home=true" className="text-[#0066FF] font-semibold hover:underline flex items-center gap-1">
              ← Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminPage;
