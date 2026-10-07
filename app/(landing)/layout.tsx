import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MechaLabs Cloud — Industrial IoT Platform",
  description:
    "MechaLabs Cloud connects your ESP32 and BLE devices to a real-time industrial dashboard. Monitor telemetry, send commands, and manage device fleets with precision.",
  keywords: [
    "IoT platform",
    "industrial IoT",
    "ESP32",
    "BLE",
    "MQTT",
    "telemetry",
    "device management",
    "MechaLabs",
  ],
  openGraph: {
    title: "MechaLabs Cloud — Industrial IoT Platform",
    description:
      "Connect your ESP32 and BLE devices to a real-time industrial dashboard.",
    type: "website",
  },
};

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
