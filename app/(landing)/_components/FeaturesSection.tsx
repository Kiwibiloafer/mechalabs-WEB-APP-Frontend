const FEATURES = [
  {
    icon: "⚡",
    title: "Real-Time WebSocket",
    description:
      "Sub-100ms telemetry streaming with auto-reconnect. Your dashboard stays live without polling.",
    tag: "Core",
  },
  {
    icon: "📡",
    title: "MQTT + BLE Bridge",
    description:
      "Native ESP32 MQTT support. BLE-to-cloud bridging for sensors that can't speak Wi-Fi directly.",
    tag: "Connectivity",
  },
  {
    icon: "📊",
    title: "Custom Datastreams",
    description:
      "Define typed streams: INTEGER, DOUBLE, BOOLEAN, STRING. Set units, ranges, categories freely.",
    tag: "Flexibility",
  },
  {
    icon: "🎛️",
    title: "Device Commands",
    description:
      "Send commands to actuators with tracked status: PENDING → SENT → SUCCESS/FAILED/TIMEOUT.",
    tag: "Control",
  },
  {
    icon: "🔐",
    title: "JWT Auth + RBAC",
    description:
      "Role-based permissions at endpoint level. Granular access: DEVICE_READ, COMMAND_CREATE, and more.",
    tag: "Security",
  },
  {
    icon: "🏭",
    title: "Fleet Management",
    description:
      "Manage multiple devices under one account. Track firmware versions, last-seen, and online status.",
    tag: "Scale",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-b-2 border-[#2d2d2d] py-24 md:py-32"
      aria-labelledby="features-heading"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Section header */}
        <div className="mb-16">
          <div className="inline-block bg-[#f5c400] px-3 py-1 mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-black">
              Features
            </span>
          </div>
          <h2
            id="features-heading"
            className="text-3xl md:text-5xl font-bold text-white leading-tight tracking-tight"
          >
            Everything you need to
            <br />
            <span className="text-[#f5c400]">run industrial IoT.</span>
          </h2>
          <p className="mt-4 text-[#6b6b6b] max-w-xl text-base leading-relaxed">
            MechaLabs Cloud is built for engineers who need reliability over
            flashiness. Every feature serves a real-world hardware use case.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-0 border-2 border-[#2d2d2d]">
          {FEATURES.map((feat, i) => (
            <div
              key={feat.title}
              className={`p-8 group transition-colors duration-150 hover:bg-[#111] ${
                // right border except last column
                (i + 1) % 3 !== 0 ? "border-r-2 border-[#2d2d2d]" : ""
              } ${
                // bottom border except last row
                i < FEATURES.length - 3 ? "border-b-2 border-[#2d2d2d]" : ""
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <span className="text-3xl" aria-hidden="true">
                  {feat.icon}
                </span>
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#4a4a4a] border border-[#2d2d2d] px-2 py-0.5">
                  {feat.tag}
                </span>
              </div>
              <h3 className="text-base font-bold text-white tracking-tight mb-2 group-hover:text-[#f5c400] transition-colors duration-150">
                {feat.title}
              </h3>
              <p className="text-sm text-[#6b6b6b] leading-relaxed">
                {feat.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
