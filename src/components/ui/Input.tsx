"use client";

import * as React from "react";
import { cn } from "@/utils/cn";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftAddon?: React.ReactNode;
  rightAddon?: React.ReactNode;
}

export function Input({
  label,
  error,
  hint,
  leftAddon,
  rightAddon,
  className,
  id,
  ...props
}: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-bold uppercase tracking-widest text-black"
        >
          {label}
          {props.required && (
            <span className="text-[#e63946] ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div className="relative flex">
        {leftAddon && (
          <div className="flex items-center px-3 border-2 border-r-0 border-black bg-[#ececec] text-sm font-mono">
            {leftAddon}
          </div>
        )}

        <input
          id={inputId}
          className={cn(
            "flex-1 px-4 py-2.5 text-sm font-medium bg-white text-black",
            "border-2 border-black",
            "placeholder:text-[#909090] placeholder:font-normal",
            "transition-all duration-100",
            "focus:outline-none focus:ring-3 focus:ring-[#f5c400] focus:ring-offset-0",
            "disabled:bg-[#f9f9f9] disabled:opacity-60 disabled:cursor-not-allowed",
            error && "border-[#e63946] focus:ring-[#e63946]",
            leftAddon && "border-l-0",
            rightAddon && "border-r-0",
            className
          )}
          aria-invalid={!!error}
          aria-describedby={
            error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
          }
          {...props}
        />

        {rightAddon && (
          <div className="flex items-center px-3 border-2 border-l-0 border-black bg-[#ececec] text-sm font-mono">
            {rightAddon}
          </div>
        )}
      </div>

      {error && (
        <p
          id={`${inputId}-error`}
          className="text-xs font-bold text-[#e63946] uppercase tracking-wide"
          role="alert"
        >
          ⚠ {error}
        </p>
      )}

      {!error && hint && (
        <p
          id={`${inputId}-hint`}
          className="text-xs text-[#6b6b6b]"
        >
          {hint}
        </p>
      )}
    </div>
  );
}
