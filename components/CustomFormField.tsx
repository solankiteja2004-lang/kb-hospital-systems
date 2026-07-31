"use client";

import React from "react";
import Image from "next/image";
import { Control } from "react-hook-form";
import PhoneInput from "react-phone-number-input";
import DatePicker from "react-datepicker";
import { E164Number } from "libphonenumber-js/core";

import { Checkbox } from "./ui/checkbox";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectTrigger, SelectValue } from "./ui/select";
import { Textarea } from "./ui/textarea";

import "react-phone-number-input/style.css";
import "react-datepicker/dist/react-datepicker.css";

export enum FormFieldType {
  INPUT = "input",
  TEXTAREA = "textarea",
  PHONE_INPUT = "phoneInput",
  CHECKBOX = "checkbox",
  DATE_PICKER = "datePicker",
  SELECT = "select",
  SKELETON = "skeleton",
}

interface CustomProps {
  control: Control<any> | any;
  name: string;
  label?: string;
  placeholder?: string;
  iconSrc?: string;
  iconAlt?: string;
  disabled?: boolean;
  dateFormat?: string;
  showTimeSelect?: boolean;
  children?: React.ReactNode;
  renderSkeleton?: (field: any) => React.ReactNode;
  fieldType: FormFieldType;
  minDate?: Date;
}

const RenderInput = ({ field, props }: { field: any; props: CustomProps }) => {
  switch (props.fieldType) {
    case FormFieldType.INPUT:
      return (
        <div className="flex items-center rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 transition-all focus-within:border-[#0066FF] focus-within:ring-2 focus-within:ring-[#0066FF]/10 hover:border-slate-300 opacity-100">
          {props.iconSrc && (
            <Image
              src={props.iconSrc}
              height={16}
              width={16}
              alt={props.iconAlt || "icon"}
              className="mr-2 opacity-70 shrink-0"
            />
          )}
          <FormControl>
            <Input
              placeholder={props.placeholder}
              autoComplete="off"
              {...field}
              className="h-8 border-0 bg-transparent p-0 text-xs font-medium text-[#111827] placeholder:text-[#94A3B8] focus-visible:ring-0 focus-visible:ring-offset-0 opacity-100"
            />
          </FormControl>
        </div>
      );
    case FormFieldType.TEXTAREA:
      return (
        <FormControl>
          <Textarea
            placeholder={props.placeholder}
            {...field}
            className="min-h-[80px] rounded-lg border border-slate-200 bg-white p-2.5 text-xs font-medium text-[#111827] placeholder:text-[#94A3B8] focus-visible:border-[#0066FF] focus-visible:ring-2 focus-visible:ring-[#0066FF]/10 disabled:opacity-50"
            disabled={props.disabled}
          />
        </FormControl>
      );
    case FormFieldType.PHONE_INPUT:
      return (
        <FormControl>
          <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 transition-all focus-within:border-[#0066FF] focus-within:ring-2 focus-within:ring-[#0066FF]/10 hover:border-slate-300 opacity-100">
            <PhoneInput
              defaultCountry="US"
              placeholder={props.placeholder}
              international
              withCountryCallingCode
              value={field.value as E164Number | undefined}
              onChange={field.onChange}
              className="input-phone-custom font-medium text-[#111827]"
            />
          </div>
        </FormControl>
      );
    case FormFieldType.CHECKBOX:
      return (
        <FormControl>
          <div className="flex items-center gap-2.5">
            <Checkbox
              id={props.name}
              checked={field.value}
              onCheckedChange={field.onChange}
              className="size-3.5 border-slate-300 data-[state=checked]:bg-[#0066FF] data-[state=checked]:border-[#0066FF]"
            />
            <label htmlFor={props.name} className="cursor-pointer text-[11px] font-medium text-slate-700">
              {props.label}
            </label>
          </div>
        </FormControl>
      );
    case FormFieldType.DATE_PICKER:
      return (
        <div className="flex items-center rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 transition-all focus-within:border-[#0066FF] hover:border-slate-300 opacity-100">
          <Image
            src="/assets/icons/calendar.svg"
            height={16}
            width={16}
            alt="calendar"
            className="mr-2 opacity-70 shrink-0 filter invert-[0.3]"
          />
          <FormControl>
            <DatePicker
              showTimeSelect={props.showTimeSelect ?? false}
              selected={field.value ? new Date(field.value) : null}
              onChange={(date: Date | null) => field.onChange(date)}
              timeInputLabel="Time:"
              dateFormat={props.dateFormat ?? "MM/dd/yyyy"}
              wrapperClassName="date-picker-custom"
              showMonthDropdown
              showYearDropdown
              dropdownMode="select"
              yearDropdownItemNumber={100}
              scrollableYearDropdown
              minDate={props.minDate}
              timeIntervals={30}
            />
          </FormControl>
        </div>
      );
    case FormFieldType.SELECT:
      return (
        <FormControl>
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <FormControl>
              <SelectTrigger className="h-9 rounded-lg border-slate-200 bg-white text-xs font-medium text-[#111827] focus:ring-2 focus:ring-[#0066FF]/10">
                <SelectValue placeholder={props.placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent className="border-slate-200 bg-white text-xs font-medium text-[#111827]">
              {props.children}
            </SelectContent>
          </Select>
        </FormControl>
      );
    case FormFieldType.SKELETON:
      return props.renderSkeleton ? props.renderSkeleton(field) : null;
    default:
      return null;
  }
};

const CustomFormField = (props: CustomProps) => {
  const { control, name, label } = props;

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex-1 space-y-1">
          {props.fieldType !== FormFieldType.CHECKBOX && label && (
            <FormLabel className="text-[11.5px] font-semibold text-slate-800 block">
              {label}
            </FormLabel>
          )}
          <RenderInput field={field} props={props} />
          <FormMessage className="text-[10px] text-red-500 font-medium mt-0.5" />
        </FormItem>
      )}
    />
  );
};

export default CustomFormField;
