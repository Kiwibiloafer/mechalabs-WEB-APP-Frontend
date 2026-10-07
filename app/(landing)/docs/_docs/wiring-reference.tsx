import { DocHeading1, DocHeading2, DocParagraph, CodeBlock, PrevNextNav, DocTable, Badge } from "../_components/DocComponents";

export function WiringReferenceDoc() {
  return (
    <>
      <div className="flex items-center gap-3 mb-8"><Badge>Hardware Integration</Badge></div>
      <DocHeading1>Wiring Reference</DocHeading1>
      <DocParagraph>Standard reference wiring for ESP32 with DHT11 temperature/humidity sensor and relay module.</DocParagraph>

      <DocTable
        headers={["Component", "ESP32 Pin", "Type", "Notes"]}
        rows={[
          ["DHT11 / DHT22", "GPIO 4 (D4)", "Input (Digital)", "10k pull-up resistor to 3.3V recommended"],
          ["LED / Relay", "GPIO 2 (D2)", "Output (Digital)", "Built-in blue LED on most ESP32 DevKit boards"],
          ["VCC", "3.3V / 5V", "Power", "3.3V for DHT11; 5V for Relay module if required"],
          ["GND", "GND", "Ground", "Common system ground"],
        ]}
      />
      <DocHeading2 id="pin-diagram">Pin Diagram</DocHeading2>
      <CodeBlock>{`
ESP32 DevKit
    ┌─────────────────────────────┐
    │  3.3V ──────────── DHT VCC  │
    │  GND  ──────────── DHT GND  │
    │  D4   ──────────── DHT DATA │ (with 10k pull-up to 3.3V)
    │  D2   ──────────── LED/REL+ │
    │  GND  ──────────── LED/REL- │
    └─────────────────────────────┘`}</CodeBlock>
      <PrevNextNav prev={{ label: "ESP32 Setup Guide", slug: "esp32-setup" }} next={{ label: "MQTT Topics Schema", slug: "mqtt-topics" }} />
    </>
  );
}
