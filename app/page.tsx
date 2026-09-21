"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/useAuth";

export default function LandingPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  // Redirect authenticated users straight to dashboard
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) return null;

  return (
    <div className="min-h-screen bg-[#0d0d0d] flex flex-col">
      {/* ── Navbar ────────────────────────────────────────────────────── */}
      <header className="border-b-2 border-[#2d2d2d] px-6 py-4 flex items-center justify-between">
        <span className="font-bold text-sm tracking-widest uppercase text-[#f5c400]">
          ⬡ MechaLabs
        </span>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-xs font-bold uppercase tracking-widest text-[#b8b8b8] hover:text-white transition-colors px-4 py-2 border-2 border-transparent hover:border-[#2d2d2d]"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="text-xs font-bold uppercase tracking-widest text-black bg-[#f5c400] px-4 py-2 border-2 border-[#f5c400] shadow-[3px_3px_0px_#f5c40066] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center">
        {/* Label */}
        <div className="inline-block bg-[#f5c400] px-3 py-1 mb-8">
          <span className="text-[10px] font-bold uppercase tracking-widest text-black">
            Industrial IoT Cloud Platform
          </span>
        </div>

        {/* Headline */}
        <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight tracking-tight max-w-3xl">
          Control your{" "}
          <span className="text-[#f5c400]">machines.</span>
          <br />
          From anywhere.
        </h1>

        <p className="text-[#6b6b6b] mt-6 text-base leading-relaxed max-w-lg">
          MechaLabs Cloud connects your ESP32 and BLE devices to a real-time
          industrial dashboard. Monitor telemetry, send commands, and manage
          device fleets with precision.
        </p>

        {/* CTA */}
        <div className="flex gap-4 mt-10">
          <Link
            href="/register"
            className="inline-flex items-center px-8 py-4 text-sm font-bold uppercase tracking-widest text-black bg-[#f5c400] border-2 border-[#f5c400] shadow-[4px_4px_0px_#f5c40066] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all duration-100"
          >
            Start for Free →
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center px-8 py-4 text-sm font-bold uppercase tracking-widest text-white border-2 border-[#4a4a4a] hover:border-[#f5c400] hover:text-[#f5c400] transition-all duration-100"
          >
            Sign In
          </Link>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-3 mt-16">
          {[
            "BLE + Cloud Bridge",
            "Real-Time WebSocket",
            "Custom Datastreams",
            "Device Commands",
            "Telemetry Charts",
            "Permission-Based Access",
          ].map((feat) => (
            <span
              key={feat}
              className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a] border border-[#2d2d2d] px-3 py-1.5"
            >
              {feat}
            </span>
          ))}
        </div>
      </main>

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <footer className="border-t-2 border-[#2d2d2d] px-6 py-4 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a]">
          MechaLabs Cloud — Industrial IoT Platform
        </span>
        <span className="text-[10px] text-[#4a4a4a] font-mono">
          v0.1.0
        </span>
      </footer>
    </div>
  );
}
