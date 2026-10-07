import { DocHeading1, DocParagraph, CodeBlock, PrevNextNav, Badge } from "../_components/DocComponents";
export function PlatformioDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>Hardware Integration</Badge></div>
    <DocHeading1>PlatformIO Configuration</DocHeading1>
    <DocParagraph>Full PlatformIO project setup for MechaLabs ESP32 firmware development.</DocParagraph>
    <CodeBlock language="ini" filename="platformio.ini">{`
[env:esp32dev]
platform = espressif32
board = esp32dev
framework = arduino
monitor_speed = 115200
lib_deps =
    knolleary/PubSubClient@^2.8
    bblanchon/ArduinoJson@^6.21.4
    adafruit/DHT sensor library@^1.4.4
    adafruit/Adafruit Unified Sensor@^1.1.9`}</CodeBlock>
    <PrevNextNav prev={{ label: "MQTT Topics Schema", slug: "mqtt-topics" }} next={{ label: "Authentication", slug: "api-authentication" }} />
  </>);
}
