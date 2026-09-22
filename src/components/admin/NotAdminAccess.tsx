"use client";

import Link from "next/link";

interface NotAdminAccessProps {
  userRole?: string;
}

export function NotAdminAccess({ userRole }: NotAdminAccessProps) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border-2 border-black p-8 shadow-[6px_6px_0px_#000] text-left">
        {/* Badge */}
        <div className="inline-block bg-[#e63946] text-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest mb-4">
          403 // Access Denied
        </div>

        {/* Title */}
        <h1 className="text-2xl font-black uppercase tracking-tight text-black mb-2">
          Administrator Area
        </h1>

        {/* Description */}
        <p className="text-xs text-[#555] leading-relaxed mb-4">
          This section is strictly restricted to system administrators.
          Your current account role{" "}
          <span className="font-mono font-bold bg-[#f1f1f1] px-1.5 py-0.5 border border-[#ccc] text-black">
            {userRole ?? "USER"}
          </span>{" "}
          does not have permission to access platform management.
        </p>

        <div className="border-t-2 border-black pt-5 mt-4 flex flex-col sm:flex-row gap-3">
          <Link
            href="/dashboard"
            className="flex-1 text-center text-xs font-bold uppercase tracking-widest px-4 py-3 bg-[#f5c400] text-black border-2 border-black shadow-[2px_2px_0px_#000] hover:bg-[#e0b200] transition-colors"
          >
            ← Back to Dashboard
          </Link>
          <Link
            href="/devices"
            className="flex-1 text-center text-xs font-bold uppercase tracking-widest px-4 py-3 bg-white text-black border-2 border-black shadow-[2px_2px_0px_#000] hover:bg-black hover:text-white transition-colors"
          >
            My Devices
          </Link>
        </div>
      </div>
    </div>
  );
}
