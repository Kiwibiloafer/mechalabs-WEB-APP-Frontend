import type { Metadata } from "next";
import { DocsHeader } from "./_components/DocsHeader";
import { DocsSidebar } from "./_components/DocsSidebar";

export const metadata: Metadata = {
  title: {
    template: "%s — MechaLabs Docs",
    default: "MechaLabs Documentation",
  },
  description:
    "Official MechaLabs Cloud documentation. REST API reference, ESP32 integration guides, MQTT topics, WebSocket protocol, and more.",
};

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#0d0d0d] flex flex-col">
      <DocsHeader />

      <div className="flex flex-1 overflow-hidden" style={{ height: "calc(100vh - 56px)" }}>
        {/* Sidebar — desktop only */}
        <div className="hidden md:block h-full">
          <DocsSidebar />
        </div>

        {/* Main content area */}
        <main
          id="doc-content"
          className="flex-1 overflow-y-auto"
          tabIndex={-1}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
