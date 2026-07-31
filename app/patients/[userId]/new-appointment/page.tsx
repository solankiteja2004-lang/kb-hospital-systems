import Image from "next/image";
import Link from "next/link";
import { AppointmentForm } from "@/components/forms/AppointmentForm";
import { getPatient } from "@/lib/actions/patient.actions";
import { UserNavbar } from "@/components/UserNavbar";

export const dynamic = "force-dynamic";

const Appointment = async ({ params: { userId } }: SearchParamProps) => {
  const patient = await getPatient(userId);

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#0A122E]">
      <UserNavbar userId={userId} />
      <main className="relative flex-1 w-full flex items-center justify-center overflow-x-hidden py-8 px-4">
        {/* Hospital Background Photo */}
        <img
          src="/assets/images/hospital_lobby.jpg"
          alt="Hospital Lobby Background"
          className="fixed inset-0 w-full h-full object-cover object-center filter blur-[0.5px] z-0"
        />

        {/* Soft Dark Blue Overlay */}
        <div className="fixed inset-0 bg-gradient-to-b from-[#121E48]/75 via-[#0F1B42]/80 to-[#081028]/90 z-10 backdrop-blur-[1px] pointer-events-none" />

        {/* Floating White Card Container */}
        <div className="relative z-20 w-full max-w-[800px] bg-white rounded-[32px] p-6 md:p-10 shadow-[0_25px_65px_-10px_rgba(0,0,0,0.55)] border border-white/80 my-4">
          {/* Brand Header */}
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <Image
                src="/assets/icons/kb-heart-logo.svg"
                height={40}
                width={40}
                alt="KB Hospital Systems"
                className="h-10 w-10"
              />
              <div>
                <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
                  <span className="text-[#0066FF]">KB</span> Hospital Systems
                </h1>
                <p className="text-xs font-medium text-slate-500">
                  Smart Care. Better Health.
                </p>
              </div>
            </div>

            <Link
              href="/?home=true"
              className="text-xs font-semibold bg-blue-50 text-[#0066FF] hover:bg-blue-100 px-3 py-1.5 rounded-full border border-blue-200 transition-all flex items-center gap-1"
            >
              🏠 Back to Home
            </Link>
          </div>

          {/* Appointment Form */}
          <AppointmentForm
            patientId={patient?.$id}
            userId={userId}
            type="create"
          />

          {/* Card Footer */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400">
            <p>© 2025 KB Hospital Systems</p>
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
};

export default Appointment;
