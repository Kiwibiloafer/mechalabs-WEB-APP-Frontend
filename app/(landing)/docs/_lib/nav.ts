/**
 * Docs sidebar navigation structure.
 * Each section has a slug that maps to a page component/content.
 */

export interface DocNavItem {
  slug: string;
  label: string;
  tag?: string;
}

export interface DocNavSection {
  title: string;
  items: DocNavItem[];
}

export const DOC_NAV: DocNavSection[] = [
  {
    title: "Getting Started",
    items: [
      { slug: "introduction", label: "Introduction" },
      { slug: "quickstart", label: "Quick Start", tag: "5 min" },
      { slug: "architecture", label: "Architecture Overview" },
    ],
  },
  {
    title: "Hardware Integration",
    items: [
      { slug: "esp32-setup", label: "ESP32 Setup Guide" },
      { slug: "wiring-reference", label: "Wiring Reference" },
      { slug: "mqtt-topics", label: "MQTT Topics Schema" },
      { slug: "platformio", label: "PlatformIO Config" },
    ],
  },
  {
    title: "REST API Reference",
    items: [
      { slug: "api-authentication", label: "Authentication", tag: "REST" },
      { slug: "api-devices", label: "Devices", tag: "REST" },
      { slug: "api-datastreams", label: "Datastreams", tag: "REST" },
      { slug: "api-telemetry", label: "Telemetry", tag: "REST" },
      { slug: "api-commands", label: "Commands", tag: "REST" },
      { slug: "api-admin", label: "Admin API", tag: "REST" },
      { slug: "api-errors", label: "Error Reference" },
    ],
  },
  {
    title: "WebSocket Protocol",
    items: [
      { slug: "websocket-overview", label: "WebSocket Overview" },
      { slug: "websocket-events", label: "Event Types" },
      { slug: "websocket-client", label: "Client Integration" },
    ],
  },
  {
    title: "Frontend SDK",
    items: [
      { slug: "frontend-architecture", label: "App Architecture" },
      { slug: "frontend-auth", label: "Auth & RBAC" },
      { slug: "frontend-components", label: "Design System" },
      { slug: "frontend-api-client", label: "API Client" },
    ],
  },
  {
    title: "Platform",
    items: [
      { slug: "security", label: "Security Model" },
      { slug: "rate-limiting", label: "Rate Limiting" },
      { slug: "changelog", label: "Changelog", tag: "v1.0" },
    ],
  },
];

export function getDocBySlug(slug: string): DocNavItem | undefined {
  for (const section of DOC_NAV) {
    const found = section.items.find((item) => item.slug === slug);
    if (found) return found;
  }
  return undefined;
}

export function getSectionBySlug(slug: string): DocNavSection | undefined {
  return DOC_NAV.find((s) => s.items.some((i) => i.slug === slug));
}
