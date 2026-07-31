export const GenderOptions = ["Male", "Female", "Other"];

export const PatientFormDefaultValues = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  birthDate: new Date(Date.now()),
  gender: "Male" as Gender,
  address: "",
  occupation: "",
  emergencyContactName: "",
  emergencyContactNumber: "",
  primaryPhysician: "",
  insuranceProvider: "",
  insurancePolicyNumber: "",
  allergies: "",
  currentMedication: "",
  familyMedicalHistory: "",
  pastMedicalHistory: "",
  identificationType: "Aadhaar Card",
  identificationNumber: "",
  identificationDocument: [],
  treatmentConsent: false,
  disclosureConsent: false,
  privacyConsent: false,
};

export const IdentificationTypes = [
  "Aadhaar Card",
  "Birth Certificate",
  "Driver's License",
  "Medical Insurance Card/Policy",
  "Military ID Card",
  "National Identity Card",
  "Passport",
  "Resident Alien Card (Green Card)",
  "Social Security Card",
  "State ID Card",
  "Student ID Card",
  "Voter ID Card",
];

export const Doctors = [
  {
    image: "/assets/images/dr-sharma.svg",
    name: "Dr. Arjun Sharma",
    specialty: "Cardiologist",
  },
  {
    image: "/assets/images/dr-reddy.svg",
    name: "Dr. Priya Reddy",
    specialty: "General Physician",
  },
  {
    image: "/assets/images/dr-kumar.svg",
    name: "Dr. Rohit Kumar",
    specialty: "Orthopedic Surgeon",
  },
  {
    image: "/assets/images/dr-iyer.svg",
    name: "Dr. Ananya Iyer",
    specialty: "Pediatrician",
  },
  {
    image: "/assets/images/dr-patel.svg",
    name: "Dr. Vivek Patel",
    specialty: "Neurologist",
  },
  {
    image: "/assets/images/dr-verma.svg",
    name: "Dr. Neha Verma",
    specialty: "Gynecologist",
  },
  {
    image: "/assets/images/dr-mehta.svg",
    name: "Dr. Rahul Mehta",
    specialty: "Dermatologist",
  },
  {
    image: "/assets/images/dr-nair.svg",
    name: "Dr. Pooja Nair",
    specialty: "ENT Specialist",
  },
];

export const StatusIcon = {
  scheduled: "/assets/icons/check.svg",
  pending: "/assets/icons/pending.svg",
  cancelled: "/assets/icons/cancelled.svg",
};
