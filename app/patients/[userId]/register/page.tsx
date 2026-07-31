import Image from "next/image";
import Link from "next/link";
import RegisterForm from "@/components/forms/RegisterForm";
import { getUser } from "@/lib/actions/patient.actions";
import { UserNavbar } from "@/components/UserNavbar";

export const dynamic = "force-dynamic";

const Register = async ({ params: { userId } }: SearchParamProps) => {
  const user = await getUser(userId);

  return (
    <div className="min-h-screen w-full flex flex-col bg-[#0A122E]">
      <UserNavbar userId={userId} />
      <main className="relative flex-1 w-full flex flex-col items-center justify-start overflow-y-auto py-6 px-4 scroll-smooth">
        {/* Hospital Background Photo */}
        <img
          src="/assets/images/hospital_lobby.jpg"
          alt="Hospital Lobby Background"
          className="fixed inset-0 w-full h-full object-cover object-center filter blur-[0.5px] z-0 opacity-40"
        />

        {/* Soft Dark Blue Overlay */}
        <div className="fixed inset-0 bg-gradient-to-b from-[#121E48]/85 via-[#0F1B42]/90 to-[#081028]/95 z-10 backdrop-blur-[1px] pointer-events-none" />

        {/* Floating White Card Container */}
        <div className="relative z-20 w-full max-w-[880px] bg-white rounded-[32px] p-6 md:p-10 shadow-[0_25px_65px_-10px_rgba(0,0,0,0.55)] border border-white/80 my-4 flex flex-col max-h-[92vh] overflow-y-auto scroll-smooth">
          {/* Sticky Fixed Brand Header */}
          <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md flex items-center justify-between pb-4 pt-1 border-b border-slate-100 mb-6">
            <div className="flex items-center gap-3">
              <Image
                src="/assets/icons/kb-heart-logo.svg"
                height={40}
                width={40}
                alt="KB Hospital Systems"
                className="h-10 w-10 shrink-0"
              />
              <div>
                <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
                  <span className="text-[#0066FF]">KB</span> Hospital Systems
                </h1>
                <p className="text-xs font-medium text-slate-500">
                  Patient Registration & Medical Onboarding
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-block text-[11px] font-semibold bg-blue-50 text-[#0066FF] px-3 py-1 rounded-full border border-blue-100">
                Step 2 of 2
              </span>
              <Link
                href="/?home=true"
                className="text-xs font-semibold text-[#0066FF] hover:underline px-2 py-1"
              >
                🏠 Back to Home
              </Link>
            </div>
          </div>

          {/* Patient Register Form Container */}
          <div className="flex-1 space-y-6">
            <RegisterForm user={user} userId={userId} />
          </div>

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

export default Register;
