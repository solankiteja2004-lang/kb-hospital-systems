# CarePulse - Healthcare Patient Management & Appointment System

CarePulse is a modern, pixel-perfect healthcare platform built with Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, and Appwrite backend services. It streamlines patient onboarding, registration, medical history intake, appointment scheduling, SMS notifications, and provides a full-featured Admin Management Dashboard.

![CarePulse Banner](/public/assets/icons/logo-full.svg)

---

## 🌟 Key Features

1. **Patient Onboarding**: Instant registration with name, email, and phone number validation using `react-phone-number-input`.
2. **Comprehensive Registration Form**: Complete medical profile intake including date of birth, emergency contact details, primary physician selection, insurance details, medical history, allergies, identification document upload (`react-dropzone`), and consent disclosures.
3. **Appointment Scheduling**: Patients can request appointments with their chosen doctor, preferred date/time picker (`react-datepicker`), and specific medical notes.
4. **Appointment Confirmation Screen**: Instant visual confirmation showing doctor details, scheduled time, and request summary.
5. **Admin Access Passkey**: Secure 6-digit OTP passkey authentication (`input-otp` and encrypted `localStorage`) safeguarding administrative routes.
6. **Admin Dashboard**: Real-time overview of total, scheduled, pending, and cancelled appointments with status metric cards.
7. **Interactive Appointment Management**: Data table (`@tanstack/react-table`) with paginated rows, status badges, and action modals to confirm or cancel appointments with reason inputs.
8. **SMS Notifications**: Automated SMS updates via Appwrite Messaging when appointments are confirmed or cancelled.
9. **Dark-First Modern Aesthetics**: Custom dark palette (green `#24AE7C`, dark slate backgrounds) with smooth transitions and responsive layouts.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router, Server Actions)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, PostCSS, `clsx`, `tailwind-merge`
- **UI Components**: shadcn/ui primitives (`@radix-ui`), Lucide Icons
- **Forms & Validation**: React Hook Form, Zod schema validation
- **Backend & Database**: Appwrite Node SDK (`node-appwrite`)
- **File Storage**: Appwrite Storage Buckets
- **SMS Notifications**: Appwrite Messaging (Twilio)
- **Monitoring**: Sentry (Error tracking ready)

---

## 📁 Repository Structure

```
.
├── app/
│   ├── admin/
│   │   └── page.tsx                     # Admin Dashboard
│   ├── patients/
│   │   └── [userId]/
│   │       ├── register/page.tsx        # Comprehensive Patient Registration
│   │       └── new-appointment/
│   │           ├── page.tsx             # New Appointment Request
│   │           └── success/page.tsx     # Confirmation Screen
│   ├── globals.css                      # Global styles & shadcn overrides
│   ├── layout.tsx                       # Root layout & ThemeProvider
│   └── page.tsx                         # Landing Page (Patient Onboarding)
├── components/
│   ├── forms/
│   │   ├── PatientForm.tsx              # Quick Onboarding Form
│   │   ├── RegisterForm.tsx             # Full Patient Registration Form
│   │   └── AppointmentForm.tsx          # Appointment Request/Edit Form
│   ├── table/
│   │   ├── DataTable.tsx                # Admin Data Table with Pagination
│   │   └── columns.tsx                  # Data Table Column Definitions
│   ├── ui/                              # shadcn/ui Base Components
│   ├── CustomFormField.tsx              # Universal Form Control
│   ├── FileUploader.tsx                 # Drag-and-drop ID Uploader
│   ├── PasskeyModal.tsx                 # 6-Digit Admin Security Modal
│   ├── StatCard.tsx                     # Dashboard Metric Card
│   ├── StatusBadge.tsx                  # Scheduled/Pending/Cancelled Badge
│   ├── SubmitButton.tsx                 # Form Submission Button
│   └── ThemeProvider.tsx                # Next-Themes Provider
├── constants/
│   └── index.ts                         # Doctor profiles, options, defaults
├── lib/
│   ├── actions/
│   │   ├── appointment.actions.ts       # Server Actions for Appointments & SMS
│   │   └── patient.actions.ts           # Server Actions for Patients & Users
│   ├── appwrite.config.ts               # Appwrite SDK Initialization
│   ├── utils.ts                         # Date formatting, encryption helpers
│   └── validation.ts                    # Zod validation schemas
├── public/
│   └── assets/                          # SVG icons, doctor avatars, backgrounds
├── types/
│   ├── appwrite.types.ts                # Appwrite Document Models
│   └── index.d.ts                       # Global Type Definitions
├── .env.local                           # Environment variables template
├── components.json                      # shadcn configuration
├── next.config.mjs                      # Next.js configuration
├── package.json                         # Dependencies & scripts
├── postcss.config.mjs                   # PostCSS configuration
├── tailwind.config.ts                   # Tailwind theme & animation tokens
└── tsconfig.json                        # TypeScript configuration
```

---

## ⚡ Setup & Installation

### 1. Prerequisites
Ensure you have **Node.js 18.x** or higher installed.

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env.local` file in the root directory and add your Appwrite credentials:

```env
# APPWRITE CREDENTIALS
NEXT_PUBLIC_ENDPOINT=https://cloud.appwrite.io/v1
PROJECT_ID=your_appwrite_project_id
API_KEY=your_appwrite_api_key
DATABASE_ID=your_appwrite_database_id
PATIENT_COLLECTION_ID=your_patient_collection_id
APPOINTMENT_COLLECTION_ID=your_appointment_collection_id
NEXT_PUBLIC_BUCKET_ID=your_appwrite_storage_bucket_id

# ADMIN AUTHENTICATION PASSKEY (Default: 111111)
NEXT_PUBLIC_ADMIN_PASSKEY=111111

# SENTRY (Optional)
SENTRY_AUTH_TOKEN=
```

### 4. Appwrite Setup Guide

1. **Create an Appwrite Project** at [cloud.appwrite.io](https://cloud.appwrite.io).
2. **Database & Collections**:
   - Create a Database (e.g. `carepulse_db`).
   - Create a `patients` Collection with attributes: `userId`, `name`, `email`, `phone`, `birthDate`, `gender`, `address`, `occupation`, `emergencyContactName`, `emergencyContactNumber`, `primaryPhysician`, `insuranceProvider`, `insurancePolicyNumber`, `allergies`, `currentMedication`, `familyMedicalHistory`, `pastMedicalHistory`, `identificationType`, `identificationNumber`, `identificationDocumentId`, `identificationDocumentUrl`, `privacyConsent`.
   - Create an `appointments` Collection with attributes: `patient` (Relationship to `patients`), `schedule`, `status`, `primaryPhysician`, `reason`, `note`, `userId`, `cancellationReason`.
3. **Storage Bucket**:
   - Create a Storage Bucket for identification document uploads. Set file size limit and permissions.
4. **API Key**:
   - Create an API Key in Appwrite Console with full scopes for Database, Users, Storage, and Messaging.

---

## 🏃 Running the Application

### Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

- **Patient Flow**: Visit `http://localhost:3000`, enter name, email, and phone number to start.
- **Admin Dashboard**: Click on the **Admin** link at the bottom right of the home page or navigate to `http://localhost:3000/?admin=true`. Enter passkey `111111`.

### Production Build
```bash
npm run build
npm run start
```

---

## 📝 License
This project is created for demonstration and portfolio purposes.
