import Image from "next/image";
import Link from "next/link";

import { PayNowButton } from "@/components/PayNowButton";
import { Button } from "@/components/ui/button";
import { Doctors } from "@/constants";
import { getAppointment } from "@/lib/actions/appointment.actions";
import { getPatient, getUser } from "@/lib/actions/patient.actions";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

const RequestSuccess = async ({
  searchParams,
  params: { userId },
}: SearchParamProps) => {
  const appointmentId = (searchParams?.appointmentId as string) || "";
  const appointment = await getAppointment(appointmentId);
  const patient = await getPatient(userId);
  const user = await getUser(userId);

  const patientName = patient?.name || user?.name || "Patient";
  const patientEmail = patient?.email || user?.email || "";
  const patientPhone = patient?.phone || user?.phone || "";
  const patientAddress = patient?.address || "India";

  const doctor = Doctors.find(
    (doc) => doc?.name === appointment?.primaryPhysician
  ) || Doctors[0];

  return (
    <main className="relative min-h-screen w-full flex items-center justify-center overflow-x-hidden bg-[#0A122E] py-8 px-4">
      {/* Hospital Background Photo */}
      <img
        src="/assets/images/hospital_lobby.jpg"
        alt="Hospital Lobby Background"
        className="fixed inset-0 w-full h-full object-cover object-center filter blur-[0.5px] z-0"
      />

      {/* Soft Dark Blue Overlay */}
      <div className="fixed inset-0 bg-gradient-to-b from-[#121E48]/75 via-[#0F1B42]/80 to-[#081028]/90 z-10 backdrop-blur-[1px] pointer-events-none" />

      {/* Floating White Success Card */}
      <div className="relative z-20 w-full max-w-[640px] bg-white rounded-[32px] p-7 md:p-10 shadow-[0_25px_65px_-10px_rgba(0,0,0,0.55)] border border-white/80 flex flex-col items-center text-center">
        {/* Brand Header */}
        <Link href="/" className="flex items-center gap-2.5 mb-6">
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

        {/* Success Vector Badge */}
        <div className="my-3 flex items-center justify-center">
          <Image
            src="/assets/icons/success-check.svg"
            height={100}
            width={100}
            alt="Appointment Success Check"
            className="size-20 md:size-24 shrink-0 animate-in zoom-in-75 duration-300"
          />
        </div>

        {/* Confirmation Message */}
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 max-w-[500px] mb-2">
          Your <span className="text-[#00D285]">appointment request</span> has been successfully submitted!
        </h2>
        <p className="text-xs md:text-sm text-slate-500 mb-6">
          We&apos;ll be in touch shortly to confirm your booking for <span className="font-semibold text-slate-800">{patientName}</span>.
        </p>

        {/* Appointment Details Box */}
        <div className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-6 flex flex-col md:flex-row items-center justify-around gap-4 text-xs font-medium text-slate-700">
          <div className="flex items-center gap-2">
            <Image
              src={doctor?.image || "/assets/images/dr-sharma.svg"}
              alt="doctor"
              width={36}
              height={36}
              unoptimized
              className="size-9 rounded-full border border-slate-200 object-cover"
            />
            <div className="text-left">
              <p className="font-semibold text-slate-800">{doctor?.name}</p>
              <p className="text-[11px] text-slate-500">{doctor?.specialty}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-slate-600">
            <Image
              src="/assets/icons/calendar.svg"
              height={18}
              width={18}
              alt="calendar"
              className="opacity-75"
            />
            <p>{appointment?.schedule ? formatDateTime(appointment.schedule).dateTime : "Upcoming Session"}</p>
          </div>

          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">Consultation Fee</span>
            <span className="text-sm font-bold text-[#0066FF]">₹1,500</span>
          </div>
        </div>

        {/* RAZORPAY PAYMENT MODULE INTEGRATION */}
        <div className="w-full bg-blue-50/70 border border-blue-200 rounded-2xl p-5 mb-6 flex flex-col items-center gap-3">
          <div className="flex items-center justify-between w-full text-left">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">Razorpay Instant Billing</h3>
              <p className="text-[11px] text-slate-600">Pay securely for <span className="font-semibold">{patientName}</span> ({patientEmail || patientPhone}).</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#00D285]/20 text-[#008A57]">
              Test Mode Active
            </span>
          </div>

          <PayNowButton
            amount={1500}
            appointmentId={appointmentId}
            patientId={userId}
            patientName={patientName}
            patientEmail={patientEmail}
            patientPhone={patientPhone}
            patientAddress={patientAddress}
            doctorName={doctor?.name || "Dr. Arjun Sharma"}
            doctorSpecialty={doctor?.specialty || "General Physician"}
            appointmentSchedule={appointment?.schedule ? formatDateTime(appointment.schedule).dateTime : new Date().toLocaleString()}
            buttonText="Pay ₹1,500 via Razorpay"
            className="w-full bg-gradient-to-r from-[#0066FF] to-[#00D285] hover:opacity-95 text-white font-semibold text-xs py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
          />
        </div>

        {/* Secondary Action Buttons */}
        <div className="flex items-center gap-4 mb-4">
          <Button
            asChild
            variant="outline"
            className="border-slate-300 text-slate-700 hover:bg-slate-50 text-xs py-2.5 px-4 rounded-xl"
          >
            <Link href={`/patients/${userId}/new-appointment`}>
              New Appointment
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            className="border-[#0066FF] text-[#0066FF] hover:bg-blue-50 text-xs py-2.5 px-4 rounded-xl font-medium"
          >
            <Link href="/payments">
              Payment History
            </Link>
          </Button>
        </div>

        {/* Footer */}
        <p className="text-[11px] text-slate-400">© 2025 KB Hospital Systems</p>
      </div>
    </main>
  );
};

export default RequestSuccess;
