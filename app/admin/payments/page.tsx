import Image from "next/image";
import Link from "next/link";
import { getAllPayments } from "@/lib/actions/payment.actions";
import { AdminPaymentsClient } from "@/components/AdminPaymentsClient";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";
import { TopNavbar } from "@/components/TopNavbar";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsDashboard() {
  const data = await getAllPayments();

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#0A122E]">
      <TopNavbar isAdmin={true} />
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
          {/* Admin Header */}
          <header className="flex items-center justify-between pb-6 border-b border-slate-100">
            <Link href="/?home=true" className="cursor-pointer flex items-center gap-3">
              <Image
                src="/assets/icons/kb-heart-logo.svg"
                height={36}
                width={36}
                alt="KB Hospital Systems Logo"
                className="h-9 w-9"
              />
              <span className="text-xl font-extrabold text-slate-800 tracking-tight">
                <span className="text-[#0066FF]">KB</span> Hospital Admin
              </span>
            </Link>

            <div className="flex items-center gap-3">
              <Link
                href="/?home=true"
                className="text-xs font-semibold bg-blue-50 text-[#0066FF] hover:bg-blue-100 px-3.5 py-1.5 rounded-full border border-blue-200 transition-all flex items-center gap-1"
              >
                🏠 Back to Home
              </Link>
              <Link
                href="/admin"
                className="text-xs font-semibold bg-blue-50 text-[#0066FF] hover:bg-blue-100 px-3.5 py-1.5 rounded-full border border-blue-100 transition-all"
              >
                ← Appointments Dashboard
              </Link>
              <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-3.5 py-1.5 rounded-full border border-emerald-200">
                Payments Manager
              </span>
              <AdminLogoutButton />
            </div>
          </header>

          {/* Welcome & Overview */}
          <section className="space-y-1">
            <h1 className="text-2xl font-bold text-slate-900">
              Payments & Financial Analytics Dashboard
            </h1>
            <p className="text-xs text-slate-500">
              Monitor real-time Razorpay revenue, transaction metrics, patient invoices, and export financial reports.
            </p>
          </section>

          {/* Client Interactive Table & Export Component */}
          <AdminPaymentsClient initialData={data} />

          {/* Footer */}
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
}
