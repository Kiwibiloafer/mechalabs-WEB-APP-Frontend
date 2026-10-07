"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DOC_NAV } from "../_lib/nav";

export function DocsSidebar() {
  const pathname = usePathname();
  const currentSlug = pathname.split("/docs/")[1] ?? "introduction";

  return (
    <aside
      className="w-64 shrink-0 border-r-2 border-[#2d2d2d] overflow-y-auto h-full"
      aria-label="Documentation navigation"
    >
      {/* Sidebar header */}
      <div className="sticky top-0 z-10 bg-[#0d0d0d] border-b-2 border-[#2d2d2d] px-5 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 group mb-3"
          aria-label="Back to home"
        >
          <span className="text-[#f5c400] text-base leading-none">⬡</span>
          <span className="font-bold text-xs tracking-widest uppercase text-white group-hover:text-[#f5c400] transition-colors duration-100">
            MechaLabs
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a]">
            Documentation
          </span>
          <span className="text-[9px] font-bold uppercase tracking-widest text-black bg-[#f5c400] px-1.5 py-0.5">
            v1.0
          </span>
        </div>
      </div>

      {/* Nav sections */}
      <nav className="px-3 py-4 flex flex-col gap-6">
        {DOC_NAV.map((section) => (
          <div key={section.title}>
            <p className="text-[9px] font-bold uppercase tracking-widest text-[#f5c400] px-2 mb-1.5">
              {section.title}
            </p>
            <ul className="flex flex-col gap-px">
              {section.items.map((item) => {
                const isActive = currentSlug === item.slug;
                return (
                  <li key={item.slug}>
                    <Link
                      href={`/docs/${item.slug}`}
                      className={`flex items-center justify-between px-3 py-2 text-[13px] transition-all duration-100 group ${
                        isActive
                          ? "bg-[#f5c400] text-black font-bold"
                          : "text-[#6b6b6b] hover:text-white hover:bg-[#111]"
                      }`}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <span>{item.label}</span>
                      {item.tag && (
                        <span
                          className={`text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 ${
                            isActive
                              ? "bg-black text-[#f5c400]"
                              : "border border-[#2d2d2d] text-[#4a4a4a] group-hover:border-[#4a4a4a]"
                          }`}
                        >
                          {item.tag}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Sidebar footer */}
      <div className="sticky bottom-0 bg-[#0d0d0d] border-t-2 border-[#2d2d2d] px-5 py-3">
        <p className="text-[10px] text-[#2d2d2d] font-mono">
          © 2026 MechaLabs
        </p>
      </div>
    </aside>
  );
}
