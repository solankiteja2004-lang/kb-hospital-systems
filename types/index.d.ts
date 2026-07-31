/* eslint-disable no-unused-vars */

declare type SearchParamProps = {
  params: { [key: string]: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

declare type Gender = "Male" | "Female" | "Other";
declare type Status = "pending" | "scheduled" | "cancelled";
declare type PaymentStatus = "Pending" | "Success" | "Failed" | "Refunded";
declare type PaymentMethod = "Card" | "UPI" | "NetBanking" | "Wallet" | "Cash";

declare interface CreateUserParams {
  name: string;
  email: string;
  phone: string;
}

declare interface User extends CreateUserParams {
  $id: string;
}

declare interface RegisterUserParams extends CreateUserParams {
  userId: string;
  birthDate: Date;
  gender: Gender;
  address: string;
  occupation: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  primaryPhysician: string;
  insuranceProvider: string | undefined;
  insurancePolicyNumber: string | undefined;
  allergies: string | undefined;
  currentMedication: string | undefined;
  familyMedicalHistory: string | undefined;
  pastMedicalHistory: string | undefined;
  identificationType: string | undefined;
  identificationNumber: string | undefined;
  identificationDocument: FormData | undefined;
  privacyConsent: boolean;
}

declare type CreateAppointmentParams = {
  userId: string;
  patient: string;
  primaryPhysician: string;
  reason: string;
  schedule: Date;
  status: Status;
  note: string | undefined;
};

declare type UpdateAppointmentParams = {
  appointmentId: string;
  userId: string;
  appointment: Appointment;
  type: string;
};

declare interface PaymentRecord {
  $id: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientAddress?: string;
  appointmentId: string;
  appointmentSchedule?: string;
  doctorName: string;
  doctorSpecialty?: string;
  amount: number;
  currency: string;
  orderId: string;
  paymentId: string;
  signature?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  createdAt: string;
  receiptUrl?: string;
}

declare interface CreateRazorpayOrderParams {
  amount: number;
  currency?: string;
  appointmentId: string;
  patientId: string;
  patientName: string;
  patientEmail?: string;
  patientPhone?: string;
  patientAddress?: string;
  doctorName: string;
  doctorSpecialty?: string;
  appointmentSchedule?: string;
}

declare interface VerifyRazorpayPaymentParams {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientAddress?: string;
  appointmentId: string;
  appointmentSchedule?: string;
  doctorName: string;
  doctorSpecialty?: string;
  amount: number;
  paymentMethod?: PaymentMethod;
}
