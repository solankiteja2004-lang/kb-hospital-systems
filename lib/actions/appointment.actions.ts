"use server";

import { ID, Query } from "node-appwrite";
import {
  databases,
  messaging,
  DATABASE_ID,
  APPOINTMENT_COLLECTION_ID,
} from "../appwrite.config";
import { formatDateTime, parseStringify } from "../utils";
import { Appointment } from "@/types/appwrite.types";
import { revalidatePath } from "next/cache";
import { getPatient, getUser } from "./patient.actions";
import {
  sendAppointmentConfirmationEmail,
  sendAppointmentStatusEmail,
} from "../services/email.service";

// Persistent In-Memory Appointment Store
// Use plain JS object on native `process` global to bypass Webpack/V8 Map constructor isolation across bundles
const _proc = process as any;
if (!_proc.__KB_APPOINTMENTS_DICT) _proc.__KB_APPOINTMENTS_DICT = {};
if (!_proc.__KB_APPOINTMENTS_STORE) _proc.__KB_APPOINTMENTS_STORE = new Map<string, any>();

const globalAppointmentsDict: Record<string, any> = _proc.__KB_APPOINTMENTS_DICT;
const globalAppointmentStore: Map<string, any> = _proc.__KB_APPOINTMENTS_STORE;

// CREATE APPOINTMENT
export const createAppointment = async (
  appointment: CreateAppointmentParams
) => {
  try {
    if (DATABASE_ID && APPOINTMENT_COLLECTION_ID && PROJECT_ID && API_KEY) {
      const sanitizedAppointment = {
        ...appointment,
        schedule: appointment.schedule ? new Date(appointment.schedule).toISOString() : new Date().toISOString(),
      };

      const newAppointment = await databases.createDocument(
        DATABASE_ID,
        APPOINTMENT_COLLECTION_ID,
        ID.unique(),
        sanitizedAppointment
      );

      const parsed = parseStringify(newAppointment);
      if (parsed?.$id) {
        globalAppointmentsDict[parsed.$id] = parsed;
        globalAppointmentStore.set(parsed.$id, parsed);
      }
      revalidatePath("/admin");

      try {
        const patient = await getPatient(appointment.userId);
        const user = await getUser(appointment.userId);
        const recipientEmail = patient?.email || user?.email || "delivered@resend.dev";
        const patientName = patient?.name || user?.name || "Patient";
        sendAppointmentConfirmationEmail({
          to: recipientEmail,
          patientName,
          doctorName: appointment.primaryPhysician || "Dr. Arjun Sharma",
          schedule: formatDateTime(appointment.schedule).dateTime,
          appointmentId: parsed?.$id || "apt_new",
        }).catch((err) => console.error("Resend confirmation email error:", err));
      } catch (emailErr) {
        console.warn("Could not send Resend appointment email:", emailErr);
      }

      return parsed;
    }

    throw new Error("Appwrite credentials not fully configured in environment variables.");
  } catch (error: any) {
    console.error("Create appointment fallback:", error?.message || error);

    const fallbackId = "apt_" + Math.random().toString(36).substring(2, 10);
    const fallbackAppointment = {
      $id: fallbackId,
      ...appointment,
      createdAt: new Date().toISOString(),
    };

    globalAppointmentsDict[fallbackId] = fallbackAppointment;
    globalAppointmentStore.set(fallbackId, fallbackAppointment);

    try {
      const patient = await getPatient(appointment.userId);
      const user = await getUser(appointment.userId);
      const recipientEmail = patient?.email || user?.email || "delivered@resend.dev";
      const patientName = patient?.name || user?.name || "Patient";
      sendAppointmentConfirmationEmail({
        to: recipientEmail,
        patientName,
        doctorName: appointment.primaryPhysician || "Dr. Arjun Sharma",
        schedule: formatDateTime(appointment.schedule).dateTime,
        appointmentId: fallbackId,
      }).catch((err) => console.error("Resend confirmation email error:", err));
    } catch (emailErr) {
      console.warn("Could not send Resend appointment email:", emailErr);
    }

    return parseStringify(fallbackAppointment);
  }
};

// GET RECENT APPOINTMENTS
export const getRecentAppointmentList = async () => {
  try {
    const appointments = await databases.listDocuments(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      [Query.orderDesc("$createdAt")]
    );

    const initialCounts = {
      scheduledCount: 0,
      pendingCount: 0,
      cancelledCount: 0,
    };

    const counts = (appointments.documents as Appointment[]).reduce(
      (acc, appointment) => {
        switch (appointment.status) {
          case "scheduled":
            acc.scheduledCount++;
            break;
          case "pending":
            acc.pendingCount++;
            break;
          case "cancelled":
            acc.cancelledCount++;
            break;
        }
        return acc;
      },
      initialCounts
    );

    const mappedDocuments = (appointments.documents as any[]).map((d: any) => ({
      ...d,
      patient:
        typeof d.patient === "object" && d.patient?.name
          ? d.patient
          : {
              $id: typeof d.patient === "string" ? d.patient : d.patientId || d.userId || "pat_guest",
              name: d.patientName || d.name || "Valued Patient",
            },
    }));

    const data = {
      totalCount: appointments.total,
      ...counts,
      documents: mappedDocuments,
    };

    return parseStringify(data);
  } catch (error) {
    console.error(
      "Appwrite getRecentAppointments failed, returning in-memory appointments:",
      error
    );

    const proc = process as any;
    const dict = proc.__KB_APPOINTMENTS_DICT || globalAppointmentsDict;
    const docs = Object.values(dict).map((d: any) => ({
      ...d,
      patient:
        typeof d.patient === "object" && d.patient?.name
          ? d.patient
          : {
              $id: typeof d.patient === "string" ? d.patient : d.patientId || d.userId || "pat_guest",
              name: d.patientName || d.name || "Valued Patient",
            },
    }));
    const scheduledCount = docs.filter((d: any) => d.status === "scheduled").length;
    const pendingCount = docs.filter((d: any) => d.status === "pending").length;
    const cancelledCount = docs.filter((d: any) => d.status === "cancelled").length;

    return parseStringify({
      totalCount: docs.length,
      scheduledCount,
      pendingCount,
      cancelledCount,
      documents: docs,
    });
  }
};

// SEND SMS NOTIFICATION
export const sendSMSNotification = async (userId: string, content: string) => {
  try {
    const message = await messaging.createSms(
      ID.unique(),
      content,
      [],
      [userId]
    );
    return parseStringify(message);
  } catch (error) {
    console.error("An error occurred while sending sms:", error);
  }
};

// UPDATE APPOINTMENT
export const updateAppointment = async ({
  appointmentId,
  userId,
  appointment,
  type,
}: UpdateAppointmentParams) => {
  try {
    const updatedAppointment = await databases.updateDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      appointmentId,
      appointment
    );

    if (updatedAppointment) {
      const parsed = parseStringify(updatedAppointment);
      globalAppointmentsDict[appointmentId] = parsed;
      globalAppointmentStore.set(appointmentId, parsed);
      revalidatePath("/admin");

      // Dispatch Resend status update email asynchronously
      try {
        const patient = await getPatient(userId);
        const user = await getUser(userId);
        const recipientEmail = patient?.email || user?.email || "delivered@resend.dev";
        const patientName = patient?.name || user?.name || "Patient";
        sendAppointmentStatusEmail({
          to: recipientEmail,
          patientName,
          doctorName: appointment.primaryPhysician || "Specialist Physician",
          schedule: appointment.schedule ? formatDateTime(appointment.schedule).dateTime : "Upcoming Visit",
          status: (appointment.status as any) || "scheduled",
          cancellationReason: appointment.cancellationReason,
        }).catch((err) => console.error("Resend status update email error:", err));
      } catch (emailErr) {
        console.warn("Could not send Resend status email:", emailErr);
      }

      return parsed;
    }
  } catch (error) {
    console.error("Update appointment fallback:", error);
  }

  const proc = process as any;
  const dict = proc.__KB_APPOINTMENTS_DICT || globalAppointmentsDict;

  if (dict[appointmentId]) {
    const existing = dict[appointmentId];
    const updated = { ...existing, ...appointment };
    dict[appointmentId] = updated;
    globalAppointmentStore.set(appointmentId, updated);
    return parseStringify(updated);
  }

  const updated = {
    $id: appointmentId,
    ...appointment,
  };
  dict[appointmentId] = updated;
  globalAppointmentStore.set(appointmentId, updated);
  return parseStringify(updated);
};

// MARK APPOINTMENT AS PAID
export const markAppointmentAsPaid = async (appointmentId: string) => {
  console.log(`[APPOINTMENT SERVICE] Updating appointment ${appointmentId} status to Paid`);

  try {
    if (DATABASE_ID && APPOINTMENT_COLLECTION_ID && appointmentId && !appointmentId.startsWith("apt_guest")) {
      await databases.updateDocument(
        DATABASE_ID,
        APPOINTMENT_COLLECTION_ID,
        appointmentId,
        {
          paymentStatus: "Paid",
          status: "scheduled",
        }
      );
    }
  } catch (error: any) {
    console.warn("Appwrite updateDocument paymentStatus warning:", error?.message || error);
  }

  const proc = process as any;
  const dict = proc.__KB_APPOINTMENTS_DICT || globalAppointmentsDict;
  if (dict && dict[appointmentId]) {
    dict[appointmentId].paymentStatus = "Paid";
    dict[appointmentId].status = "scheduled";
  }

  return parseStringify({ success: true, appointmentId });
};

// GET APPOINTMENT BY ID
export const getAppointment = async (appointmentId: string) => {
  try {
    const appointment = await databases.getDocument(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      appointmentId
    );

    if (appointment) {
      const parsed = parseStringify(appointment);
      globalAppointmentsDict[appointmentId] = parsed;
      globalAppointmentStore.set(appointmentId, parsed);
      return parsed;
    }
  } catch (error) {
    console.error("Appwrite getAppointment failed, checking store:", appointmentId);
  }

  const proc = process as any;
  const dict = proc.__KB_APPOINTMENTS_DICT || globalAppointmentsDict;

  if (dict[appointmentId]) {
    return parseStringify(dict[appointmentId]);
  }

  if (globalAppointmentStore.has && globalAppointmentStore.has(appointmentId)) {
    return parseStringify(globalAppointmentStore.get(appointmentId));
  }

  return null;
};

// GET USER APPOINTMENTS
export const getUserAppointments = async (userId: string) => {
  try {
    const appointments = await databases.listDocuments(
      DATABASE_ID!,
      APPOINTMENT_COLLECTION_ID!,
      [Query.equal("userId", [userId]), Query.orderDesc("$createdAt")]
    );
    return parseStringify(appointments.documents);
  } catch (error) {
    console.error("Appwrite getUserAppointments fallback:", error);
    const proc = process as any;
    const dict = proc.__KB_APPOINTMENTS_DICT || globalAppointmentsDict;
    const docs = Object.values(dict).filter(
      (d: any) => d.userId === userId || d.patient === userId
    );
    return parseStringify(docs);
  }
};
