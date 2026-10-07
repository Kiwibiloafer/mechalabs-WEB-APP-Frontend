import Link from "next/link";

const FOOTER_LINKS = {
  Product: [
    { label: "Features", href: "#features" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "Pricing", href: "#pricing" },
    { label: "Changelog", href: "/docs/changelog" },
  ],
  Developers: [
    { label: "Documentation", href: "/docs" },
    { label: "API Reference", href: "/docs/api-authentication" },
    { label: "MQTT Schema", href: "/docs/mqtt-topics" },
    { label: "WebSocket Guide", href: "/docs/websocket-overview" },
  ],
  Company: [
    { label: "About", href: "/" },
    { label: "Contact", href: "mailto:hello@mechalabs.io" },
    { label: "Privacy Policy", href: "/terms" },
    { label: "Terms of Service", href: "/terms" },
  ],
};

export function LandingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t-2 border-[#2d2d2d]" role="contentinfo">
      {/* CTA strip */}
      <div className="border-b-2 border-[#2d2d2d] bg-[#f5c400]">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-black tracking-tight leading-tight">
              Ready to connect your hardware?
            </h2>
            <p className="text-sm text-black/60 mt-1">
              Free account. No credit card required.
            </p>
          </div>
          <Link
            href="/register"
            id="footer-cta"
            className="inline-flex items-center gap-2 px-8 py-4 text-sm font-bold uppercase tracking-widest text-[#f5c400] bg-black border-2 border-black shadow-[4px_4px_0px_rgba(0,0,0,0.3)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all duration-100 whitespace-nowrap"
          >
            Create Free Account →
          </Link>
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand col */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-[#f5c400] text-xl leading-none">⬡</span>
              <span className="font-bold text-sm tracking-widest uppercase text-white">
                MechaLabs
              </span>
            </div>
            <p className="text-sm text-[#6b6b6b] leading-relaxed max-w-xs">
              Industrial IoT cloud platform for engineers who demand reliability,
              real-time data, and full control over their hardware.
            </p>
            <div className="flex gap-3 mt-6">
              <a
                href="https://github.com/mechalabs"
                aria-label="GitHub"
                className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a] border border-[#2d2d2d] px-3 py-1.5 hover:text-[#f5c400] hover:border-[#f5c400] transition-colors duration-100"
              >
                GitHub
              </a>
              <a
                href="https://twitter.com/mechalabs"
                aria-label="Twitter"
                className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a] border border-[#2d2d2d] px-3 py-1.5 hover:text-[#f5c400] hover:border-[#f5c400] transition-colors duration-100"
              >
                Twitter
              </a>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#f5c400] mb-4">
                {category}
              </h3>
              <ul className="flex flex-col gap-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-[#6b6b6b] hover:text-white transition-colors duration-100"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-16 pt-6 border-t-2 border-[#1a1a1a] flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a]">
            © {year} MechaLabs Cloud — Industrial IoT Platform
          </span>
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-mono text-[#2d2d2d]">
              v1.0.0
            </span>
            <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#2dc653]">
              <span className="w-1.5 h-1.5 bg-[#2dc653] animate-pulse" aria-hidden="true" />
              All Systems Operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
