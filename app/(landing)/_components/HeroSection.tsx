import Link from "next/link";

export function HeroSection() {
  return (
    <section
      className="relative overflow-hidden border-b-2 border-[#2d2d2d]"
      aria-label="Hero"
    >
      {/* Grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage: `
            linear-gradient(to right, #1a1a1a 1px, transparent 1px),
            linear-gradient(to bottom, #1a1a1a 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
        }}
      />

      {/* Glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(245,196,0,0.07) 0%, transparent 70%)",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-36 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-[#f5c400] px-3 py-1.5 mb-10">
          <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-black">
            Industrial IoT Cloud Platform — v1.0
          </span>
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-white leading-[1.0] tracking-tight max-w-5xl mx-auto">
          Connect.{" "}
          <span className="text-[#f5c400]">Monitor.</span>
          <br />
          Control.
        </h1>

        <p className="mt-8 text-base md:text-lg text-[#6b6b6b] max-w-2xl mx-auto leading-relaxed">
          MechaLabs Cloud bridges your{" "}
          <span className="text-[#b8b8b8] font-semibold">ESP32</span> and{" "}
          <span className="text-[#b8b8b8] font-semibold">BLE devices</span> to
          a real-time industrial dashboard. Stream telemetry, send commands, and
          manage device fleets with precision — from anywhere.
        </p>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12">
          <Link
            href="/register"
            id="hero-cta-primary"
            className="inline-flex items-center gap-2 px-8 py-4 text-sm font-bold uppercase tracking-widest text-black bg-[#f5c400] border-2 border-[#f5c400] shadow-[4px_4px_0px_#b89300] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all duration-100"
          >
            Start for Free
            <span aria-hidden="true">→</span>
          </Link>
          <Link
            href="#docs"
            id="hero-cta-docs"
            className="inline-flex items-center gap-2 px-8 py-4 text-sm font-bold uppercase tracking-widest text-white border-2 border-[#4a4a4a] hover:border-[#f5c400] hover:text-[#f5c400] transition-all duration-100"
          >
            Read the Docs
            <span aria-hidden="true">↗</span>
          </Link>
        </div>

        {/* Stats bar */}
        <div className="flex flex-wrap items-center justify-center gap-0 mt-20 border-2 border-[#2d2d2d] max-w-2xl mx-auto">
          {[
            { value: "< 100ms", label: "WebSocket Latency" },
            { value: "ESP32", label: "Native Support" },
            { value: "MQTT", label: "Protocol" },
            { value: "JWT", label: "Auth & RBAC" },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className={`flex-1 min-w-[120px] px-6 py-4 text-center ${
                i < 3 ? "border-r-2 border-[#2d2d2d]" : ""
              }`}
            >
              <p className="text-lg font-bold text-[#f5c400] font-mono">
                {stat.value}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a] mt-0.5">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
