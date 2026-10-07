"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { DOC_NAV } from "../_lib/nav";
import { usePathname } from "next/navigation";

export function DocsHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  // Close mobile menu on navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const currentSlug = pathname.split("/docs/")[1] ?? "introduction";

  return (
    <>
      <header className="h-14 border-b-2 border-[#2d2d2d] flex items-center justify-between px-4 md:px-6 bg-[#0d0d0d]/95 backdrop-blur-sm sticky top-0 z-50">
        {/* Left: Logo + breadcrumb (desktop) / hamburger (mobile) */}
        <div className="flex items-center gap-4">
          {/* Hamburger for mobile */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 text-[#6b6b6b] hover:text-white border border-[#2d2d2d] hover:border-[#f5c400] transition-colors duration-100"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
            >
              {mobileOpen ? (
                <>
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </>
              ) : (
                <>
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </>
              )}
            </svg>
          </button>

          {/* Desktop: Logo */}
          <Link
            href="/"
            className="hidden md:flex items-center gap-2 group"
            aria-label="MechaLabs Home"
          >
            <span className="text-[#f5c400] text-base leading-none">⬡</span>
            <span className="font-bold text-xs tracking-widest uppercase text-white group-hover:text-[#f5c400] transition-colors duration-100">
              MechaLabs
            </span>
          </Link>
          <span className="hidden md:block text-[#2d2d2d] font-mono">/</span>
          <span className="hidden md:block text-[11px] font-bold uppercase tracking-widest text-[#6b6b6b]">
            Docs
          </span>
        </div>

        {/* Right: search (decorative) + links */}
        <div className="flex items-center gap-3">
          {/* Fake search bar */}
          <div className="hidden sm:flex items-center gap-0 border border-[#2d2d2d] hover:border-[#4a4a4a] transition-colors duration-100">
            <div className="px-3 py-2 text-[#4a4a4a]">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </div>
            <input
              type="search"
              placeholder="Search docs..."
              aria-label="Search documentation"
              className="bg-transparent text-[12px] text-white placeholder:text-[#4a4a4a] outline-none border-none w-36 py-2 pr-3"
              style={{ boxShadow: "none" }}
            />
            <kbd className="hidden lg:block text-[10px] font-mono text-[#4a4a4a] border-l border-[#2d2d2d] px-2 py-2 bg-[#111]">
              ⌘K
            </kbd>
          </div>
          <a
            href="https://github.com/mechalabs"
            aria-label="GitHub"
            className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a] hover:text-white transition-colors duration-100 hidden sm:block"
          >
            GitHub
          </a>
          <Link
            href="/register"
            className="text-[10px] font-bold uppercase tracking-widest text-black bg-[#f5c400] px-3 py-2 hover:bg-[#e0b200] transition-colors duration-100"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div
            className="bg-black/60 flex-1"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="w-72 bg-[#0d0d0d] border-r-2 border-[#2d2d2d] overflow-y-auto flex flex-col">
            <div className="px-5 py-4 border-b-2 border-[#2d2d2d]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a]">
                Documentation
              </p>
            </div>
            <nav className="px-3 py-4 flex flex-col gap-6 flex-1">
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
                            className={`flex items-center justify-between px-3 py-2 text-sm transition-all duration-100 ${
                              isActive
                                ? "bg-[#f5c400] text-black font-bold"
                                : "text-[#6b6b6b] hover:text-white hover:bg-[#111]"
                            }`}
                          >
                            <span>{item.label}</span>
                            {item.tag && (
                              <span className="text-[9px] font-bold uppercase tracking-widest border border-[#2d2d2d] text-[#4a4a4a] px-1.5 py-0.5">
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
          </div>
        </div>
      )}
    </>
  );
}
