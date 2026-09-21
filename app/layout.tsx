import type { Metadata } from "next";
import { Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/providers/AppProviders";

// ─── Fonts ───────────────────────────────────────────────────────────────────

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

// ─── Metadata ────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: {
    template: "%s // MechaLabs",
    default: "MechaLabs Cloud",
  },
  description:
    "MechaLabs Cloud — Industrial IoT device management and monitoring platform.",
  keywords: ["IoT", "device management", "telemetry", "monitoring", "MechaLabs"],
};

// ─── Root Layout ─────────────────────────────────────────────────────────────

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${spaceMono.variable} h-full`}
    >
      <body className="min-h-full bg-[#f9f9f9] font-[family-name:var(--font-space-grotesk)]">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
