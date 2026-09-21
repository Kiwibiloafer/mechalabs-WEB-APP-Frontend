"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { DeviceCredentials } from "@/types/device.types";

interface CredentialsBannerProps {
  credentials: DeviceCredentials;
  onDismiss: () => void;
}

/**
 * One-time display of device credentials after creation.
 * Backend only returns deviceSecret once — user must copy it now.
 */
export function CredentialsBanner({
  credentials,
  onDismiss,
}: CredentialsBannerProps) {
  const [copiedId, setCopiedId] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);

  async function copy(text: string, type: "id" | "secret") {
    await navigator.clipboard.writeText(text);
    if (type === "id") {
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } else {
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2000);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-lg mx-4">
        <Card shadow="xl" padding="lg">
          {/* Header */}
          <div className="bg-[#f5c400] -mx-7 -mt-7 px-7 py-4 mb-6 border-b-2 border-black">
            <p className="text-[10px] font-bold uppercase tracking-widest text-black">
              ⚠ Save these credentials now
            </p>
            <h2 className="text-lg font-bold text-black mt-1">
              Device Created Successfully
            </h2>
            <p className="text-xs text-black/70 mt-1">
              The Device Secret is shown only once and cannot be recovered.
            </p>
          </div>

          <div className="space-y-4">
            {/* Device ID */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b] mb-1">
                Device ID
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 font-mono text-sm bg-[#f9f9f9] border-2 border-black px-3 py-2 text-black">
                  {credentials.deviceId}
                </code>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => copy(credentials.deviceId, "id")}
                >
                  {copiedId ? "✓ Copied" : "Copy"}
                </Button>
              </div>
            </div>

            {/* Device Secret */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b] mb-1">
                Device Secret
                <span className="ml-2 text-[#e63946]">⚠ One-time display</span>
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 font-mono text-xs bg-[#0d0d0d] text-[#f5c400] border-2 border-black px-3 py-2 break-all">
                  {credentials.deviceSecret}
                </code>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => copy(credentials.deviceSecret, "secret")}
                >
                  {copiedSecret ? "✓ Copied" : "Copy"}
                </Button>
              </div>
            </div>

            <p className="text-xs text-[#6b6b6b] border-l-4 border-[#f5c400] pl-3">
              Use these credentials to authenticate your device via MQTT.
              Store the secret securely — it will not be shown again.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t-2 border-black">
            <Button
              variant="primary"
              size="md"
              fullWidth
              onClick={onDismiss}
            >
              I have saved the credentials
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
