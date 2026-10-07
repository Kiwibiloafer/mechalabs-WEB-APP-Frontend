import Link from "next/link";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "#pricing" },
];

export function LandingNav() {
  return (
    <header className="sticky top-0 z-50 border-b-2 border-[#2d2d2d] bg-[#0d0d0d]/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 group"
          aria-label="MechaLabs Home"
        >
          <span className="text-[#f5c400] text-xl leading-none select-none">
            ⬡
          </span>
          <span className="font-bold text-sm tracking-widest uppercase text-white group-hover:text-[#f5c400] transition-colors duration-100">
            MechaLabs
          </span>
          <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a] border border-[#2d2d2d] px-1.5 py-0.5 ml-1">
            Cloud
          </span>
        </Link>

        {/* Nav links — desktop */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-[11px] font-bold uppercase tracking-widest text-[#6b6b6b] hover:text-white px-3 py-2 transition-colors duration-100"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Auth buttons */}
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            id="nav-signin"
            className="hidden sm:inline-flex text-[11px] font-bold uppercase tracking-widest text-[#b8b8b8] hover:text-white px-4 py-2 border-2 border-transparent hover:border-[#2d2d2d] transition-all duration-100"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            id="nav-get-started"
            className="inline-flex text-[11px] font-bold uppercase tracking-widest text-black bg-[#f5c400] px-4 py-2.5 border-2 border-[#f5c400] shadow-[3px_3px_0px_#b89300] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
