"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LandingNav } from "../../../app/(landing)/_components/LandingNav";
import { LandingFooter } from "../../../app/(landing)/_components/LandingFooter";

interface PublicNotFoundViewProps {
  pathname?: string;
}

export function PublicNotFoundView({ pathname = "" }: PublicNotFoundViewProps) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = "404 // Target Not Found — MechaLabs Cloud";
  }, []);

  const handleCopyPath = () => {
    if (!pathname && typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
    } else {
      navigator.clipboard.writeText(pathname);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#080808] text-white flex flex-col justify-between selection:bg-[#f5c400] selection:text-black">
      {/* Header */}
      <LandingNav />

      {/* Main 404 Content */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-16 relative overflow-hidden">
        {/* Subtle background industrial grid pattern */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, rgba(245, 196, 0, 0.08) 0%, transparent 60%),
              linear-gradient(to right, #1f1f1f 1px, transparent 1px),
              linear-gradient(to bottom, #1f1f1f 1px, transparent 1px)`,
            backgroundSize: "100% 100%, 40px 40px, 40px 40px",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-3xl">
          {/* Cyberpunk / Neo-Brutalist Frame */}
          <div className="border-2 border-[#2d2d2d] bg-[#0d0d0d] shadow-[8px_8px_0px_rgba(0,0,0,0.8)]">
            {/* Terminal Window Header Bar */}
            <div className="flex items-center justify-between px-4 py-3 border-b-2 border-[#2d2d2d] bg-[#141414]">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-none bg-[#e63946] border border-black inline-block" />
                <span className="w-3 h-3 rounded-none bg-[#f5c400] border border-black inline-block" />
                <span className="w-3 h-3 rounded-none bg-[#2a9d8f] border border-black inline-block" />
                <span className="text-[11px] font-mono tracking-widest text-[#888] ml-2 uppercase">
                  MECHALABS://SYSTEM_DIAGNOSTICS
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-[#f5c400] animate-pulse" />
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#f5c400]">
                  ERR_HTTP_404
                </span>
              </div>
            </div>

            {/* Content Area */}
            <div className="p-6 sm:p-10 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8 mb-8">
                {/* 404 Monospace Emblem */}
                <div className="relative flex-shrink-0">
                  <div className="text-7xl sm:text-8xl md:text-9xl font-black font-mono tracking-tighter text-[#f5c400] select-none leading-none drop-shadow-[0_0_20px_rgba(245,196,0,0.25)]">
                    404
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-black text-[#f5c400] border-2 border-[#f5c400] px-2 py-0.5 text-[10px] font-mono font-bold tracking-widest uppercase">
                    ⬡ LOST_LINK
                  </div>
                </div>

                {/* Status & Headline */}
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-[#1a1a1a] border border-[#333] text-[11px] font-mono text-[#a0a0a0]">
                    <span className="text-[#f5c400]">⚠</span> TARGET COORDINATES UNREACHABLE
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white">
                    Halaman Tidak Ditemukan
                  </h1>

                  <p className="text-sm text-[#8e8e8e] max-w-md leading-relaxed">
                    Sinyal terputus. Endpoint atau rute yang Anda tuju tidak terdaftar di sistem MechaLabs Cloud atau mungkin telah dipindahkan.
                  </p>
                </div>
              </div>

              {/* Diagnostic Box: Requested Path */}
              {pathname && (
                <div className="mb-8 p-3 sm:p-4 bg-[#080808] border border-[#262626] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0 font-mono text-xs">
                    <span className="text-[#666] select-none flex-shrink-0">REQUEST_URI:</span>
                    <span className="text-[#f5c400] truncate">{pathname}</span>
                  </div>
                  <button
                    onClick={handleCopyPath}
                    type="button"
                    className="flex-shrink-0 text-[10px] font-mono uppercase tracking-wider px-2 py-1 border border-[#3a3a3a] text-[#888] hover:text-white hover:border-[#666] transition-colors"
                  >
                    {copied ? "COPIED ✓" : "COPY PATH"}
                  </button>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#1f1f1f]">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-black bg-[#f5c400] px-5 py-3 border-2 border-[#f5c400] shadow-[3px_3px_0px_#b89300] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
                >
                  <span>⬡</span> Kembali ke Beranda
                </Link>

                <Link
                  href="/docs"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white bg-[#141414] px-5 py-3 border-2 border-[#2d2d2d] hover:border-[#f5c400] hover:text-[#f5c400] transition-colors"
                >
                  <span>📖</span> Buka Dokumentasi
                </Link>

                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#a0a0a0] hover:text-white px-4 py-3 border-2 border-transparent hover:border-[#2d2d2d] transition-all"
                >
                  <span>🔐</span> Masuk ke Console
                </Link>

                <button
                  onClick={() => router.back()}
                  type="button"
                  className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#666] hover:text-[#bbb] px-3 py-3 transition-colors ml-auto"
                >
                  <span>↶</span> Halaman Sebelumnya
                </button>
              </div>
            </div>

            {/* Quick Diagnostic Links Strip */}
            <div className="border-t-2 border-[#2d2d2d] bg-[#080808] p-4 sm:p-6">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#555] block mb-3">
                TAUTAN SISTEM REKOMENDASI //
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                <Link
                  href="/docs/quickstart"
                  className="p-2 border border-[#1f1f1f] bg-[#0d0d0d] text-[#888] hover:text-[#f5c400] hover:border-[#333] transition-colors"
                >
                  → Quickstart Guide
                </Link>
                <Link
                  href="/docs/mqtt-topics"
                  className="p-2 border border-[#1f1f1f] bg-[#0d0d0d] text-[#888] hover:text-[#f5c400] hover:border-[#333] transition-colors"
                >
                  → MQTT Schema
                </Link>
                <Link
                  href="/docs/architecture"
                  className="p-2 border border-[#1f1f1f] bg-[#0d0d0d] text-[#888] hover:text-[#f5c400] hover:border-[#333] transition-colors"
                >
                  → Architecture
                </Link>
                <Link
                  href="/help/trouble-shooting"
                  className="p-2 border border-[#1f1f1f] bg-[#0d0d0d] text-[#888] hover:text-[#f5c400] hover:border-[#333] transition-colors"
                >
                  → Troubleshooting
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <LandingFooter />
    </div>
  );
}
