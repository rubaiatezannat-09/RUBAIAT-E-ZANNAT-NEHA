import React from 'react';

interface FormFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function FormField({
  id,
  label,
  hint,
  error,
  required,
  children,
}: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-[#23192D] flex items-center gap-1"
      >
        <span>{label}</span>
        {required && (
          <span className="text-[#68458A]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-[#5C4D6E]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}

export const INPUT_CLASSES =
  'w-full min-h-[44px] rounded-xl border border-[#E8DFF0] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#23192D] placeholder:text-[#5C4D6E]/65 transition-colors hover:border-[#C8A9E8] focus:border-[#68458A] focus:outline-none';
