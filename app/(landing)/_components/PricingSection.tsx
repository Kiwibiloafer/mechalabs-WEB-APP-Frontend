const PLANS = [
  {
    name: "Free",
    price: "0",
    period: "forever",
    description: "For individual engineers and hobbyists getting started with IoT.",
    highlight: false,
    features: [
      "Up to 3 devices",
      "10 datastreams per device",
      "7-day telemetry history",
      "WebSocket real-time",
      "MQTT connectivity",
      "Community support",
    ],
    cta: "Get Started",
    ctaHref: "/register",
    unavailable: [],
  },
  {
    name: "Pro",
    price: "29",
    period: "/ month",
    description: "For small teams running production IoT deployments.",
    highlight: true,
    features: [
      "Up to 50 devices",
      "Unlimited datastreams",
      "90-day telemetry history",
      "WebSocket real-time",
      "MQTT + BLE bridge",
      "Priority email support",
      "Custom roles & permissions",
      "Device fleet management",
    ],
    cta: "Start Free Trial",
    ctaHref: "/register",
    unavailable: [],
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For large-scale industrial deployments with SLA requirements.",
    highlight: false,
    features: [
      "Unlimited devices",
      "Unlimited datastreams",
      "Unlimited history",
      "Dedicated MQTT broker",
      "On-premise deployment",
      "99.9% SLA guarantee",
      "Dedicated support",
      "Custom integrations",
    ],
    cta: "Contact Sales",
    ctaHref: "mailto:sales@mechalabs.io",
    unavailable: [],
  },
];

export function PricingSection() {
  return (
    <section
      id="pricing"
      className="border-b-2 border-[#2d2d2d] py-24 md:py-32 bg-[#080808]"
      aria-labelledby="pricing-heading"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="mb-16 text-center">
          <div className="inline-block bg-[#f5c400] px-3 py-1 mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-black">
              Pricing
            </span>
          </div>
          <h2
            id="pricing-heading"
            className="text-3xl md:text-5xl font-bold text-white leading-tight tracking-tight"
          >
            Simple, transparent{" "}
            <span className="text-[#f5c400]">pricing.</span>
          </h2>
          <p className="mt-4 text-[#6b6b6b] max-w-lg mx-auto text-base leading-relaxed">
            No hidden fees. No vendor lock-in. Start free, scale when you need
            to.
          </p>
        </div>

        {/* Plans grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-2 border-[#2d2d2d]">
          {PLANS.map((plan, i) => (
            <div
              key={plan.name}
              className={`flex flex-col p-8 ${
                i < PLANS.length - 1 ? "border-b-2 md:border-b-0 md:border-r-2 border-[#2d2d2d]" : ""
              } ${plan.highlight ? "bg-[#111]" : ""}`}
            >
              {/* Plan name */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">
                  {plan.name}
                </span>
                {plan.highlight && (
                  <span className="text-[9px] font-bold uppercase tracking-widest text-black bg-[#f5c400] px-2 py-0.5">
                    Most Popular
                  </span>
                )}
              </div>

              {/* Price */}
              <div className="mb-2">
                <span
                  className={`text-5xl font-bold font-mono leading-none ${
                    plan.highlight ? "text-[#f5c400]" : "text-white"
                  }`}
                >
                  {plan.price === "Custom" ? "" : "$"}
                  {plan.price}
                </span>
                {plan.period && (
                  <span className="text-sm text-[#6b6b6b] ml-1">
                    {plan.period}
                  </span>
                )}
                {plan.price === "Custom" && (
                  <span className="text-3xl font-bold text-white">Custom</span>
                )}
              </div>

              <p className="text-sm text-[#6b6b6b] leading-relaxed mb-6">
                {plan.description}
              </p>

              {/* CTA */}
              <a
                href={plan.ctaHref}
                id={`pricing-cta-${plan.name.toLowerCase()}`}
                className={`inline-flex items-center justify-center px-6 py-3 text-xs font-bold uppercase tracking-widest border-2 transition-all duration-100 mb-8 ${
                  plan.highlight
                    ? "text-black bg-[#f5c400] border-[#f5c400] shadow-[3px_3px_0px_#b89300] hover:shadow-none hover:translate-x-[3px] hover:translate-y-[3px]"
                    : "text-white border-[#4a4a4a] hover:border-[#f5c400] hover:text-[#f5c400]"
                }`}
              >
                {plan.cta} →
              </a>

              {/* Features list */}
              <ul className="flex flex-col gap-2.5">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <span
                      className="text-[#2dc653] mt-px shrink-0 font-bold text-sm"
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                    <span className="text-sm text-[#b8b8b8]">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
