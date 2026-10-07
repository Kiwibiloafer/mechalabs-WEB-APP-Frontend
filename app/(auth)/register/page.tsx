"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/features/auth/useAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

// ─── Validation Schema ───────────────────────────────────────────────────────

const registerSchema = z
  .object({
    firstName: z
      .string()
      .min(1, "First name is required")
      .max(50, "First name too long"),
    lastName: z
      .string()
      .min(1, "Last name is required")
      .max(50, "Last name too long"),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(100, "Password too long"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    agreedToTerms: z.boolean().refine((val) => val === true, {
      message: "You must accept the Terms of Service to continue",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

// ─── Page ────────────────────────────────────────────────────────────────────

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      agreedToTerms: false,
    },
  });

  const agreedToTerms = watch("agreedToTerms");

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    try {
      await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        agreedToTerms: values.agreedToTerms,
      });
      router.push("/dashboard");
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Registration failed. Try again."
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#f9f9f9] flex">
      {/* ── Left panel — branding ──────────────────────────────────────── */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-[#0d0d0d] border-r-2 border-black p-10">
        <div>
          <Link
            href="/"
            className="flex items-center gap-2 group w-fit"
            aria-label="Back to MechaLabs Home"
          >
            <span className="text-[#f5c400] text-xl leading-none">⬡</span>
            <span className="font-bold text-lg tracking-widest uppercase text-white group-hover:text-[#f5c400] transition-colors duration-100">
              MechaLabs
            </span>
          </Link>
        </div>

        <div>
          <h1 className="text-4xl font-bold text-white leading-tight tracking-tight">
            Join the
            <br />
            <span className="text-[#f5c400]">MechaLabs Cloud.</span>
          </h1>
          <p className="text-[#6b6b6b] mt-4 text-sm leading-relaxed max-w-xs">
            Create your account to start managing your IoT infrastructure.
            Connect devices, stream telemetry, and send commands in real time.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "BLE + Cloud", desc: "Seamless connectivity" },
            { label: "Real-Time", desc: "WebSocket telemetry" },
            { label: "Secure", desc: "JWT auth + permissions" },
            { label: "Extensible", desc: "Custom datastreams" },
          ].map((item) => (
            <div
              key={item.label}
              className="border border-[#2d2d2d] p-3"
            >
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#f5c400]">
                {item.label}
              </p>
              <p className="text-[10px] text-[#6b6b6b] mt-0.5">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Right panel — register form ────────────────────────────────── */}
      <div className="flex flex-1 items-center justify-center px-6 py-12 overflow-y-auto">
        <div className="w-full max-w-sm">
          {/* Header */}
          <div className="mb-8">
            <div className="inline-block bg-[#f5c400] px-2 py-1 mb-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-black">
                New Account
              </span>
            </div>
            <h2 className="text-2xl font-bold text-black tracking-tight">
              Create your account
            </h2>
            <p className="text-sm text-[#6b6b6b] mt-1">
              Fill in your details to get started
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-5"
            id="register-form"
          >
            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="register-first-name"
                label="First name"
                type="text"
                autoComplete="given-name"
                placeholder="John"
                error={errors.firstName?.message}
                required
                {...register("firstName")}
              />
              <Input
                id="register-last-name"
                label="Last name"
                type="text"
                autoComplete="family-name"
                placeholder="Doe"
                error={errors.lastName?.message}
                required
                {...register("lastName")}
              />
            </div>

            <Input
              id="register-email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              error={errors.email?.message}
              required
              {...register("email")}
            />

            <Input
              id="register-password"
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="Min. 8 characters"
              error={errors.password?.message}
              hint="At least 8 characters"
              required
              {...register("password")}
            />

            <Input
              id="register-confirm-password"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              error={errors.confirmPassword?.message}
              required
              {...register("confirmPassword")}
            />

            {/* ── Terms & Conditions Checkbox ───────────────────────── */}
            <div className="space-y-1.5">
              <label
                htmlFor="register-agree-terms"
                className={`flex items-start gap-3 cursor-pointer group p-3 border-2 transition-all duration-100 ${
                  errors.agreedToTerms
                    ? "border-[#e63946] bg-red-50"
                    : agreedToTerms
                    ? "border-black bg-white"
                    : "border-[#d9d9d9] bg-white hover:border-[#b8b8b8]"
                }`}
              >
                {/* Custom checkbox */}
                <div className="relative mt-0.5 shrink-0">
                  <input
                    id="register-agree-terms"
                    type="checkbox"
                    className="sr-only"
                    aria-describedby={
                      errors.agreedToTerms
                        ? "terms-error"
                        : undefined
                    }
                    {...register("agreedToTerms")}
                  />
                  <div
                    className={`w-5 h-5 border-2 flex items-center justify-center transition-all duration-100 ${
                      agreedToTerms
                        ? "bg-black border-black"
                        : errors.agreedToTerms
                        ? "border-[#e63946] bg-white"
                        : "border-[#b8b8b8] bg-white group-hover:border-black"
                    }`}
                    aria-hidden="true"
                  >
                    {agreedToTerms && (
                      <svg
                        width="12"
                        height="10"
                        viewBox="0 0 12 10"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M1 5L4.5 8.5L11 1"
                          stroke="#f5c400"
                          strokeWidth="2.5"
                          strokeLinecap="square"
                        />
                      </svg>
                    )}
                  </div>
                </div>

                {/* Label text */}
                <span className="text-xs text-[#4a4a4a] leading-relaxed">
                  I have read and agree to the{" "}
                  <Link
                    href="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-black underline underline-offset-2 decoration-[#f5c400] decoration-2 hover:text-[#f5c400] transition-colors duration-100"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Terms of Service
                  </Link>{" "}
                  and acknowledge that I am at least 18 years of age.
                </span>
              </label>

              {/* Terms error */}
              {errors.agreedToTerms && (
                <p
                  id="terms-error"
                  className="text-[11px] font-bold text-[#e63946] flex items-center gap-1.5"
                  role="alert"
                >
                  <span aria-hidden="true">⚠</span>
                  {errors.agreedToTerms.message}
                </p>
              )}
            </div>

            {/* Server error */}
            {serverError && (
              <div
                className="border-2 border-[#e63946] bg-white p-3 shadow-[2px_2px_0px_#e63946]"
                role="alert"
              >
                <p className="text-xs font-bold text-[#e63946] uppercase tracking-wide">
                  ⚠ {serverError}
                </p>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isSubmitting}
              id="register-submit"
              disabled={isSubmitting}
            >
              Create Account
            </Button>
          </form>

          {/* Footer links */}
          <div className="mt-6 pt-6 border-t-2 border-[#ececec] text-center">
            <p className="text-xs text-[#6b6b6b]">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-black underline underline-offset-2 decoration-[#f5c400] decoration-2 hover:text-[#f5c400] transition-colors"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
