import Image from "next/image";
import { PatientForm } from "@/components/forms/PatientForm";
import { UserNavbar } from "@/components/UserNavbar";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

const Home = async () => {
  const host = (await headers()).get("host");

  if (host === "kb-hospital-admin.vercel.app") {
    redirect("/admin/login");
  }
  return (
    <div className="min-h-screen w-full flex flex-col bg-[#060B1E]">
      <UserNavbar />
      <main className="relative flex-1 w-full flex items-center justify-center overflow-hidden">
        {/* 1. Fullscreen Hospital Lobby Background Photo */}
        <img
          src="/assets/images/hospital_lobby.jpg"
          alt="Hospital Lobby Background"
          className="absolute inset-0 w-full h-full object-cover object-center filter blur-[0.5px]"
        />

        {/* 2. Doctor Positioned directly */}
        <img
          src="/assets/images/doctor_sharma.jpg"
          alt="Dr. A. Sharma"
          className="absolute bottom-0 right-0 h-[92vh] max-w-[48vw] object-contain object-bottom pointer-events-none z-0"
        />

        {/* 3. Dark Blue Transparent Overlay across hero section */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#121E48]/70 via-[#0F1B42]/75 to-[#081028]/85 backdrop-blur-[1px] pointer-events-none z-10" />

        {/* 4. Top-Left Decorative Dotted Grid Pattern */}
        <img
          src="/assets/icons/dot-grid.svg"
          alt="decorative dots"
          className="absolute top-6 left-6 w-14 h-14 opacity-75 pointer-events-none hidden sm:block z-30"
        />

        {/* 5. Bottom-Right Decorative Dotted Grid Pattern */}
        <img
          src="/assets/icons/dot-grid.svg"
          alt="decorative dots"
          className="absolute bottom-6 right-6 w-14 h-14 opacity-75 pointer-events-none hidden sm:block z-30"
        />

        {/* 6. Centered Floating White Patient Card */}
        <div className="relative z-20 w-full max-w-[360px] bg-white rounded-[26px] p-5 md:p-6 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.55)] border border-white/80 my-6 mx-3">
          <PatientForm />
        </div>
      </main>
    </div>
  );
};

export default Home;
