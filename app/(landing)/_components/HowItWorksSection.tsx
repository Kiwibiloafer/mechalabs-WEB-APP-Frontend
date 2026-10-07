const STEPS = [
  {
    step: "01",
    title: "Create your account",
    description:
      "Register with your email. Your account gets a default USER role with read access. Upgrade permissions from the admin panel.",
    code: `POST /auth/register
{
  "email": "engineer@company.com",
  "password": "••••••••",
  "firstName": "Ada",
  "lastName": "Lovelace"
}`,
  },
  {
    step: "02",
    title: "Register a device",
    description:
      "Create a device entry and grab the MQTT credentials. Flash your ESP32 with the device ID and secret to start connecting.",
    code: `POST /devices
{
  "deviceId": "esp32-factory-001",
  "name": "Factory Sensor Node",
  "description": "Temperature + Vibration"
}
// → returns { secretKey, mqttTopic }`,
  },
  {
    step: "03",
    title: "Define datastreams",
    description:
      "Declare what your device will publish. Set data types, units, ranges, and whether the stream is read, write, or bidirectional.",
    code: `POST /devices/:id/datastreams
{
  "key": "temperature",
  "dataType": "DOUBLE",
  "unit": "°C",
  "category": "SENSOR",
  "direction": "READ",
  "minValue": -40,
  "maxValue": 125
}`,
  },
  {
    step: "04",
    title: "Stream telemetry & send commands",
    description:
      "Your device publishes over MQTT. The dashboard subscribes over WebSocket — live charts, device status, and command history.",
    code: `// ESP32 publishes:
mechalabs/esp32-factory-001/telemetry
{ "temperature": 72.4, "vibration": 0.03 }

// Dashboard receives in real-time via WS:
{ "stream": "temperature", "value": 72.4,
  "timestamp": "2026-10-01T14:22:01Z" }`,
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-b-2 border-[#2d2d2d] py-24 md:py-32 bg-[#080808]"
      aria-labelledby="how-heading"
    >
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="mb-16">
          <div className="inline-block bg-[#f5c400] px-3 py-1 mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-black">
              How It Works
            </span>
          </div>
          <h2
            id="how-heading"
            className="text-3xl md:text-5xl font-bold text-white leading-tight tracking-tight"
          >
            From firmware to dashboard
            <br />
            <span className="text-[#f5c400]">in four steps.</span>
          </h2>
        </div>

        {/* Steps */}
        <div className="flex flex-col gap-0">
          {STEPS.map((step, i) => (
            <div
              key={step.step}
              className={`grid grid-cols-1 lg:grid-cols-2 gap-0 border-2 border-[#2d2d2d] ${
                i > 0 ? "border-t-0" : ""
              }`}
            >
              {/* Text */}
              <div className="p-8 lg:p-10 border-b-2 lg:border-b-0 lg:border-r-2 border-[#2d2d2d]">
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-4xl font-bold font-mono text-[#2d2d2d] leading-none select-none">
                    {step.step}
                  </span>
                  <div className="h-px flex-1 bg-[#2d2d2d]" />
                </div>
                <h3 className="text-xl font-bold text-white tracking-tight mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-[#6b6b6b] leading-relaxed">
                  {step.description}
                </p>
              </div>

              {/* Code block */}
              <div className="p-6 lg:p-8 bg-[#0d0d0d]">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-2.5 h-2.5 bg-[#e63946]" aria-hidden="true" />
                  <div className="w-2.5 h-2.5 bg-[#f5c400]" aria-hidden="true" />
                  <div className="w-2.5 h-2.5 bg-[#2dc653]" aria-hidden="true" />
                  <span className="ml-2 text-[10px] font-mono text-[#4a4a4a] uppercase tracking-wider">
                    example
                  </span>
                </div>
                <pre className="text-xs font-mono text-[#b8b8b8] leading-relaxed overflow-x-auto whitespace-pre-wrap">
                  <code>{step.code}</code>
                </pre>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
