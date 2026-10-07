import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDocBySlug, DOC_NAV } from "../_lib/nav";

// ─── Import all doc pages from ../_docs ───────────────────────────────────────
import {
  IntroductionDoc,
  QuickstartDoc,
  ArchitectureDoc,
  Esp32SetupDoc,
  WiringReferenceDoc,
  MqttTopicsDoc,
  PlatformioDoc,
  ApiAuthenticationDoc,
  ApiDevicesDoc,
  ApiDatastreamsDoc,
  ApiTelemetryDoc,
  ApiCommandsDoc,
  ApiAdminDoc,
  ApiErrorsDoc,
  WebsocketOverviewDoc,
  WebsocketEventsDoc,
  WebsocketClientDoc,
  FrontendArchitectureDoc,
  FrontendAuthDoc,
  FrontendComponentsDoc,
  FrontendApiClientDoc,
  SecurityDoc,
  RateLimitingDoc,
  ChangelogDoc,
} from "../_docs";

const DOC_PAGES: Record<string, React.ComponentType> = {
  introduction: IntroductionDoc,
  quickstart: QuickstartDoc,
  architecture: ArchitectureDoc,
  "esp32-setup": Esp32SetupDoc,
  "wiring-reference": WiringReferenceDoc,
  "mqtt-topics": MqttTopicsDoc,
  platformio: PlatformioDoc,
  "api-authentication": ApiAuthenticationDoc,
  "api-devices": ApiDevicesDoc,
  "api-datastreams": ApiDatastreamsDoc,
  "api-telemetry": ApiTelemetryDoc,
  "api-commands": ApiCommandsDoc,
  "api-admin": ApiAdminDoc,
  "api-errors": ApiErrorsDoc,
  "websocket-overview": WebsocketOverviewDoc,
  "websocket-events": WebsocketEventsDoc,
  "websocket-client": WebsocketClientDoc,
  "frontend-architecture": FrontendArchitectureDoc,
  "frontend-auth": FrontendAuthDoc,
  "frontend-components": FrontendComponentsDoc,
  "frontend-api-client": FrontendApiClientDoc,
  security: SecurityDoc,
  "rate-limiting": RateLimitingDoc,
  changelog: ChangelogDoc,
};

// Generate static params for all slugs
export function generateStaticParams() {
  return Object.keys(DOC_PAGES).map((slug) => ({ slug }));
}

// Generate metadata per page
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) return { title: "Not Found" };
  return {
    title: `${doc.label} | MechaLabs Cloud Docs`,
    description: `MechaLabs Cloud documentation — ${doc.label}`,
  };
}

export default async function DocPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const DocComponent = DOC_PAGES[slug];
  if (!DocComponent) notFound();
  return (
    <div className="max-w-4xl mx-auto px-6 md:px-10 py-12 pb-24">
      <DocComponent />
    </div>
  );
}
