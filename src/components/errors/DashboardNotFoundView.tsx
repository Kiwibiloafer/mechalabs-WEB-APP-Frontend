"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface DashboardNotFoundViewProps {
  pathname?: string;
}

export function DashboardNotFoundView({ pathname = "" }: DashboardNotFoundViewProps) {
  const router = useRouter();

  useEffect(() => {
    document.title = "404 // Route Not Found — MechaLabs Console";
  }, []);

  return (
    <div className="space-y-6 max-w-5xl mx-auto py-2">
      {/* ── Breadcrumb ────────────────────────────────────────────────── */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-mono text-[#6b6b6b]">
        <Link href="/dashboard" className="hover:text-black hover:underline">
          Console
        </Link>
        <span>/</span>
        <span className="text-black font-bold uppercase">404 Not Found</span>
      </nav>

      {/* ── Main Neo-Brutalist 404 Card ───────────────────────────────── */}
      <div className="border-2 border-black bg-white shadow-[6px_6px_0px_#000]">
        {/* Caution Header Strip */}
        <div className="flex items-center justify-between px-5 py-3 border-b-2 border-black bg-[#f5c400]">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xs uppercase tracking-widest text-black">
              ⬡ MECHALABS CONSOLE // ROUTE_DISCONNECTED
            </span>
          </div>
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-black bg-white/40 border border-black px-2 py-0.5">
            STATUS: 404
          </span>
        </div>

        {/* Card Body */}
        <div className="p-6 md:p-10">
          <div className="flex flex-col md:flex-row items-start gap-6 md:gap-10">
            {/* Visual 404 Code */}
            <div className="flex-shrink-0 border-2 border-black bg-[#0d0d0d] text-[#f5c400] p-6 shadow-[4px_4px_0px_#000] text-center min-w-[160px]">
              <span className="block text-5xl md:text-6xl font-black font-mono leading-none tracking-tight">
                404
              </span>
              <span className="block text-[10px] font-mono font-bold uppercase tracking-widest mt-2 border-t border-[#333] pt-2 text-[#aaa]">
                UNRESOLVED
              </span>
            </div>

            {/* Explanatory Text */}
            <div className="space-y-3 flex-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border border-[#e63946] bg-[#e63946]/10 text-[#e63946] text-xs font-mono font-bold uppercase">
                <span>⚠</span> Target endpoint not registered
              </div>

              <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-black">
                Halaman Dashboard Tidak Ditemukan
              </h1>

              <p className="text-sm text-[#4a4a4a] leading-relaxed max-w-xl">
                Rute dashboard, perangkat, atau telemetry view yang Anda tuju tidak tersedia di dalam MechaLabs Console. URL mungkin salah ketik atau data telah dihapus.
              </p>

              {/* Path readout */}
              {pathname && (
                <div className="mt-3 p-3 bg-[#f5f5f5] border border-[#d9d9d9] font-mono text-xs flex items-center gap-2 overflow-hidden">
                  <span className="text-[#888] select-none flex-shrink-0">URL:</span>
                  <span className="text-black font-bold truncate">{pathname}</span>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 pt-6 border-t-2 border-[#eee] flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-black bg-[#f5c400] px-5 py-3 border-2 border-black shadow-[3px_3px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
            >
              <span>▣</span> Kembali ke Dashboard
            </Link>

            <Link
              href="/devices"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-black bg-white px-5 py-3 border-2 border-black shadow-[3px_3px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
            >
              <span>◈</span> Daftar Perangkat
            </Link>

            <Link
              href="/monitoring"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-black bg-white px-5 py-3 border-2 border-black shadow-[3px_3px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
            >
              <span>◉</span> Live Monitoring
            </Link>

            <button
              onClick={() => router.back()}
              type="button"
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#6b6b6b] hover:text-black px-4 py-3 border-2 border-transparent hover:border-[#d9d9d9] transition-all ml-auto"
            >
              <span>↶</span> Kembali ke Halaman Sebelumnya
            </button>
          </div>
        </div>
      </div>

      {/* ── Quick Dashboard Shortcuts ──────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
        <Link
          href="/dashboard"
          className="p-4 border-2 border-black bg-white shadow-[3px_3px_0px_#000] hover:bg-[#fafafa] hover:translate-x-[1px] hover:translate-y-[1px] transition-all block group"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-lg">▣</span>
            <span className="text-[10px] font-mono text-[#888] group-hover:text-black">NAV_01 →</span>
          </div>
          <span className="font-bold text-xs uppercase tracking-wider text-black block">Dashboard</span>
          <span className="text-[11px] text-[#6b6b6b] mt-0.5 block">Ringkasan status & telemetry</span>
        </Link>

        <Link
          href="/devices"
          className="p-4 border-2 border-black bg-white shadow-[3px_3px_0px_#000] hover:bg-[#fafafa] hover:translate-x-[1px] hover:translate-y-[1px] transition-all block group"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-lg">◈</span>
            <span className="text-[10px] font-mono text-[#888] group-hover:text-black">NAV_02 →</span>
          </div>
          <span className="font-bold text-xs uppercase tracking-wider text-black block">Devices Fleet</span>
          <span className="text-[11px] text-[#6b6b6b] mt-0.5 block">Kelola node ESP32 & BLE</span>
        </Link>

        <Link
          href="/monitoring"
          className="p-4 border-2 border-black bg-white shadow-[3px_3px_0px_#000] hover:bg-[#fafafa] hover:translate-x-[1px] hover:translate-y-[1px] transition-all block group"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-lg">◉</span>
            <span className="text-[10px] font-mono text-[#888] group-hover:text-black">NAV_03 →</span>
          </div>
          <span className="font-bold text-xs uppercase tracking-wider text-black block">Live Monitoring</span>
          <span className="text-[11px] text-[#6b6b6b] mt-0.5 block">Streaming grafik sensor waktu-nyata</span>
        </Link>

        <Link
          href="/help"
          className="p-4 border-2 border-black bg-white shadow-[3px_3px_0px_#000] hover:bg-[#fafafa] hover:translate-x-[1px] hover:translate-y-[1px] transition-all block group"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-lg">◇</span>
            <span className="text-[10px] font-mono text-[#888] group-hover:text-black">NAV_04 →</span>
          </div>
          <span className="font-bold text-xs uppercase tracking-wider text-black block">Help & Topics</span>
          <span className="text-[11px] text-[#6b6b6b] mt-0.5 block">Dokumentasi MQTT & panduan</span>
        </Link>
      </div>
    </div>
  );
}
