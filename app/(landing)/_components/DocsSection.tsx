import Link from "next/link";

const DOC_SECTIONS = [
  {
    category: "Getting Started",
    items: [
      { title: "Quick Start Guide", tag: "5 min", href: "/docs/quickstart" },
      { title: "ESP32 Firmware Setup", tag: "Guide", href: "/docs/esp32-setup" },
      { title: "MQTT Configuration", tag: "Reference", href: "/docs/mqtt-topics" },
    ],
  },
  {
    category: "API Reference",
    items: [
      { title: "Authentication", tag: "REST", href: "/docs/api-authentication" },
      { title: "Devices", tag: "REST", href: "/docs/api-devices" },
      { title: "Datastreams", tag: "REST", href: "/docs/api-datastreams" },
      { title: "Telemetry", tag: "REST", href: "/docs/api-telemetry" },
      { title: "Commands", tag: "REST", href: "/docs/api-commands" },
    ],
  },
  {
    category: "Integrations",
    items: [
      { title: "WebSocket Protocol", tag: "WS", href: "/docs/websocket-overview" },
      { title: "MQTT Topics Schema", tag: "MQTT", href: "/docs/mqtt-topics" },
      { title: "Hardware Wiring", tag: "Hardware", href: "/docs/wiring-reference" },
    ],
  },
  {
    category: "Platform",
    items: [
      { title: "Security & RBAC", tag: "Security", href: "/docs/security" },
      { title: "Rate Limiting", tag: "Security", href: "/docs/rate-limiting" },
      { title: "Changelog", tag: "v1.0", href: "/docs/changelog" },
    ],
  },
];

export function DocsSection() {
  return (
    <section
      id="docs"
      className="border-b-2 border-[#2d2d2d] py-24 md:py-32"
      aria-labelledby="docs-heading"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <div className="inline-block bg-[#f5c400] px-3 py-1 mb-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-black">
                Documentation
              </span>
            </div>
            <h2
              id="docs-heading"
              className="text-3xl md:text-5xl font-bold text-white leading-tight tracking-tight"
            >
              Docs built for
              <br />
              <span className="text-[#f5c400]">engineers.</span>
            </h2>
            <p className="mt-4 text-[#6b6b6b] max-w-lg text-base leading-relaxed">
              Every API endpoint documented with request/response examples.
              No tutorials for beginners — straight to the point.
            </p>
          </div>

          {/* Quick search bar */}
          <Link
            href="/docs"
            className="flex items-center gap-0 border-2 border-[#2d2d2d] hover:border-[#f5c400] transition-colors duration-100 max-w-xs w-full group cursor-pointer"
            aria-label="Go to documentation search"
          >
            <div className="flex-1 px-4 py-3 text-sm text-[#4a4a4a] group-hover:text-white transition-colors duration-100">
              Search 24+ docs...
            </div>
            <div className="px-3 py-3 border-l-2 border-[#2d2d2d] group-hover:border-[#f5c400] text-[#4a4a4a] group-hover:text-[#f5c400] transition-colors duration-100">
              <svg
                width="16"
                height="16"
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
          </Link>
        </div>

        {/* Doc grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 border-2 border-[#2d2d2d]">
          {DOC_SECTIONS.map((section, si) => (
            <div
              key={section.category}
              className={`${si < DOC_SECTIONS.length - 1 ? "border-r-2 border-[#2d2d2d]" : ""}`}
            >
              {/* Category header */}
              <div className="px-6 py-4 border-b-2 border-[#2d2d2d] bg-[#111]">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#f5c400]">
                  {section.category}
                </span>
              </div>
              {/* Links */}
              <ul className="divide-y-2 divide-[#1a1a1a]">
                {section.items.map((item) => (
                  <li key={item.title}>
                    <Link
                      href={item.href}
                      className="flex items-center justify-between px-6 py-4 group hover:bg-[#111] transition-colors duration-100"
                    >
                      <span className="text-sm text-[#b8b8b8] group-hover:text-white transition-colors duration-100">
                        {item.title}
                      </span>
                      <span className="text-[9px] font-bold uppercase tracking-widest text-[#4a4a4a] border border-[#2d2d2d] px-1.5 py-0.5 group-hover:border-[#f5c400] group-hover:text-[#f5c400] transition-colors duration-100">
                        {item.tag}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* API endpoint preview */}
        <div className="mt-8 border-2 border-[#2d2d2d]">
          <div className="flex items-center gap-4 px-6 py-4 border-b-2 border-[#2d2d2d] bg-[#111] overflow-x-auto">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#f5c400] shrink-0">
              API Preview
            </span>
            <div className="flex items-center gap-2 font-mono text-sm shrink-0">
              <span className="text-[#2dc653] font-bold">GET</span>
              <span className="text-[#b8b8b8]">/api/v1/devices/:id/datastreams</span>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            <div className="p-6 border-b-2 lg:border-b-0 lg:border-r-2 border-[#2d2d2d]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a] mb-3">
                Request
              </p>
              <pre className="text-xs font-mono text-[#b8b8b8] leading-relaxed">{`GET /api/v1/devices/esp32-001/datastreams
Authorization: Bearer <access_token>
Accept: application/json`}</pre>
            </div>
            <div className="p-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#4a4a4a] mb-3">
                Response — 200 OK
              </p>
              <pre className="text-xs font-mono text-[#b8b8b8] leading-relaxed">{`{
  "success": true,
  "data": [
    {
      "key": "temperature",
      "dataType": "DOUBLE",
      "unit": "°C",
      "direction": "READ",
      "category": "SENSOR"
    }
  ]
}`}</pre>
            </div>
          </div>
        </div>

        {/* Full Docs CTA */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-6 p-6 border-2 border-[#2d2d2d] bg-[#111]">
          <div>
            <p className="text-white font-bold text-base">Looking for complete reference guides?</p>
            <p className="text-sm text-[#6b6b6b] mt-1">Explore 24+ guides, ESP32 wiring blueprints, PlatformIO configs, and real-time WebSocket protocol specs.</p>
          </div>
          <Link
            href="/docs"
            id="docs-explore-btn"
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-widest text-black bg-[#f5c400] border-2 border-[#f5c400] shadow-[3px_3px_0px_#b89300] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all duration-100 shrink-0"
          >
            Explore Full Documentation →
          </Link>
        </div>
      </div>
    </section>
  );
}
