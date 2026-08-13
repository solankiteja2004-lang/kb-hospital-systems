"use client";

import { ColumnDef } from "@tanstack/react-table";
import Image from "next/image";

import { Doctors } from "@/constants";
import { formatDateTime } from "@/lib/utils";
import { Appointment } from "@/types/appwrite.types";

import { AppointmentModal } from "../AppointmentModal";
import StatusBadge from "../StatusBadge";

export const columns: ColumnDef<Appointment>[] = [
  {
    header: "#",
    cell: ({ row }) => {
      return <p className="text-xs font-bold text-slate-800">{row.index + 1}</p>;
    },
  },
  {
    accessorKey: "patient",
    header: "Patient",
    cell: ({ row }) => {
      const appointment = row.original;
      const patientName =
        typeof appointment.patient === "object" && appointment.patient?.name && appointment.patient.name !== "Valued Patient"
          ? appointment.patient.name
          : (appointment as any).patientName || (appointment as any).name || "Registered Patient";

      return <p className="text-xs font-bold text-slate-900">{patientName}</p>;
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const appointment = row.original;
      return (
        <div className="min-w-[115px]">
          <StatusBadge status={appointment.status} />
        </div>
      );
    },
  },
  {
    accessorKey: "schedule",
    header: "Appointment",
    cell: ({ row }) => {
      const appointment = row.original;
      return (
        <p className="text-xs font-semibold text-slate-700 min-w-[100px]">
          {formatDateTime(appointment.schedule).dateTime}
        </p>
      );
    },
  },
  {
    accessorKey: "primaryPhysician",
    header: "Doctor",
    cell: ({ row }) => {
      const appointment = row.original;
      const rawPhysician = appointment.primaryPhysician || "";
      const cleanPhysician = rawPhysician.replace(/^Dr\.\s*/i, "").trim();

      const doctor =
        Doctors.find(
          (d) =>
            d.name === rawPhysician ||
            d.name.replace(/^Dr\.\s*/i, "").trim() === cleanPhysician
        ) || Doctors[0];

      return (
        <div className="flex items-center gap-3">
          <Image
            src={doctor.image}
            alt={doctor.name}
            width={100}
            height={100}
            className="size-8 rounded-full border border-slate-200"
          />
          <p className="whitespace-nowrap text-xs font-bold text-slate-900">{doctor.name}</p>
        </div>
      );
    },
  },
  {
    id: "actions",
    header: () => <div className="pl-4">Actions</div>,
    cell: ({ row }) => {
      const appointment = row.original;
      const resolvedPatientId =
        typeof appointment.patient === "object" && appointment.patient?.$id
          ? appointment.patient.$id
          : typeof appointment.patient === "string"
          ? appointment.patient
          : (appointment as any).patientId || appointment.userId || "pat_guest";

      return (
        <div className="flex gap-1">
          <AppointmentModal
            patientId={resolvedPatientId}
            userId={appointment.userId}
            appointment={appointment}
            type="schedule"
            title="Schedule Appointment"
            description="Please confirm the following details to schedule."
          />
          <AppointmentModal
            patientId={resolvedPatientId}
            userId={appointment.userId}
            appointment={appointment}
            type="cancel"
            title="Cancel Appointment"
            description="Are you sure you want to cancel your appointment?"
          />
        </div>
      );
    },
  },
];
