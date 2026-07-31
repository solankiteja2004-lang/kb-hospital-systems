"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Form } from "@/components/ui/form";
import { createUser } from "@/lib/actions/patient.actions";
import { setOnboardingComplete } from "@/lib/actions/onboarding.actions";
import { UserFormValidation } from "@/lib/validation";

import "react-phone-number-input/style.css";
import CustomFormField, { FormFieldType } from "../CustomFormField";
import SubmitButton from "../SubmitButton";

export const PatientForm = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  // Client-side auto check for completed onboarding in localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const isExplicitHome = urlParams.get("home") === "true";
      const isCompleted = localStorage.getItem("onboarding_completed");
      const userId = localStorage.getItem("onboarding_user_id");

      if (isCompleted === "true" && userId && !isExplicitHome) {
        setOnboardingComplete(userId).then(() => {
          router.push(`/patients/${userId}/new-appointment`);
        });
      }
    }
  }, [router]);

  const form = useForm<z.infer<typeof UserFormValidation>>({
    resolver: zodResolver(UserFormValidation),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof UserFormValidation>) => {
    setIsLoading(true);

    try {
      const user = {
        name: values.name,
        email: values.email,
        phone: values.phone,
      };

      const newUser = await createUser(user);

      if (newUser) {
        // Save onboarding completion state and patient details locally
        if (typeof window !== "undefined") {
          localStorage.setItem("onboarding_completed", "true");
          localStorage.setItem("onboarding_user_id", newUser.$id);
          localStorage.setItem("patient_name", values.name);
          localStorage.setItem("patient_email", values.email);
          localStorage.setItem("patient_phone", values.phone);
        }
        await setOnboardingComplete(newUser.$id);
        router.push(`/patients/${newUser.$id}/register`);
      }
    } catch (error) {
      console.log(error);
    }

    setIsLoading(false);
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Brand Logo & Header */}
      <div className="flex flex-col items-center text-center mb-4">
        <div className="mb-1.5">
          <Image
            src="/assets/icons/kb-heart-logo.svg"
            height={38}
            width={38}
            alt="KB Hospital Systems"
            className="h-9.5 w-9.5"
          />
        </div>
        <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">
          <span className="text-[#0066FF]">KB</span> Hospital Systems
        </h1>
        <p className="text-xs font-medium text-slate-500 mt-0.5">
          Smart Care. Better Health.
        </p>

        {/* Pulse Line Divider */}
        <div className="my-2 flex items-center justify-center">
          <Image
            src="/assets/icons/pulse-divider.svg"
            height={18}
            width={95}
            alt="Pulse Divider"
            className="opacity-75"
          />
        </div>

        {/* Welcome Text */}
        <h2 className="text-xl font-bold text-slate-900 mt-0.5">
          Hi there 👋
        </h2>
        <p className="text-xs font-normal text-slate-500 mt-0.5">
          Get started with appointments.
        </p>
      </div>

      {/* Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-3">
          <CustomFormField
            fieldType={FormFieldType.INPUT}
            control={form.control}
            name="name"
            label="Full name"
            placeholder="John Doe"
            iconSrc="/assets/icons/user.svg"
            iconAlt="user"
          />

          <CustomFormField
            fieldType={FormFieldType.INPUT}
            control={form.control}
            name="email"
            label="Email"
            placeholder="johndoe@gmail.com"
            iconSrc="/assets/icons/email.svg"
            iconAlt="email"
          />

          <CustomFormField
            fieldType={FormFieldType.PHONE_INPUT}
            control={form.control}
            name="phone"
            label="Phone number"
            placeholder="(555) 123-4567"
          />

          <div className="pt-1">
            <SubmitButton
              isLoading={isLoading}
              className="w-full bg-gradient-to-r from-[#0066FF] to-[#00D285] hover:opacity-95 text-white font-semibold text-xs py-2.5 rounded-lg shadow-sm transition-all flex items-center justify-center gap-1.5"
            >
              Get Started <span className="text-sm">→</span>
            </SubmitButton>
          </div>
        </form>
      </Form>

      {/* Card Footer */}
      <div className="mt-4 flex flex-col items-center space-y-0.5">
        <p className="text-[10.5px] font-normal text-slate-400">
          © 2025 KB Hospital Systems
        </p>
      </div>
    </div>
  );
};
