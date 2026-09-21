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

const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

// ─── Page ────────────────────────────────────────────────────────────────────

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    try {
      await login(values);
      router.push("/dashboard");
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Login failed. Try again."
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#f9f9f9] flex">
      {/* ── Left panel — branding ──────────────────────────────────────── */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-[#0d0d0d] border-r-2 border-black p-10">
        <div>
          <span className="text-[#f5c400] font-bold text-lg tracking-widest uppercase">
            ⬡ MechaLabs
          </span>
        </div>

        <div>
          <h1 className="text-4xl font-bold text-white leading-tight tracking-tight">
            Industrial IoT
            <br />
            <span className="text-[#f5c400]">Device Cloud.</span>
          </h1>
          <p className="text-[#6b6b6b] mt-4 text-sm leading-relaxed max-w-xs">
            Monitor, control, and analyze your devices in real time. Built for
            engineers who need precision and reliability.
          </p>
        </div>

        <div className="flex gap-6">
          {["DEVICES", "TELEMETRY", "COMMANDS", "REALTIME"].map((tag) => (
            <span
              key={tag}
              className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a] border-b-2 border-[#2d2d2d] pb-0.5"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* ── Right panel — login form ───────────────────────────────────── */}
      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          {/* Header */}
          <div className="mb-8">
            <div className="inline-block bg-[#f5c400] px-2 py-1 mb-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-black">
                Authentication
              </span>
            </div>
            <h2 className="text-2xl font-bold text-black tracking-tight">
              Sign in to your account
            </h2>
            <p className="text-sm text-[#6b6b6b] mt-1">
              Enter your credentials to access the dashboard
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-5"
            id="login-form"
          >
            <Input
              id="login-email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              error={errors.email?.message}
              required
              {...register("email")}
            />

            <Input
              id="login-password"
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              error={errors.password?.message}
              required
              {...register("password")}
            />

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
              id="login-submit"
            >
              Sign In
            </Button>
          </form>

          {/* Footer links */}
          <div className="mt-6 pt-6 border-t-2 border-[#ececec] text-center">
            <p className="text-xs text-[#6b6b6b]">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-black underline underline-offset-2 decoration-[#f5c400] decoration-2 hover:text-[#f5c400] transition-colors"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
