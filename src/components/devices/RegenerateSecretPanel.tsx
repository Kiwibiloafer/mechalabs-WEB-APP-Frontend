"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { DeviceCredentials } from "@/types/device.types";

interface RegenerateSecretProps {
  deviceId: string; // internal UUID
  deviceName: string;
}

/**
 * Regenerate Device Secret feature.
 *
 * NOTE: The original deviceSecret is shown ONLY once at creation time
 * (one-way hash stored in backend). Recovery of the original is NOT possible.
 *
 * This component allows the user to:
 * 1. Confirm they understand the old secret will be invalidated
 * 2. Enter their account password for confirmation
 * 3. Receive a brand-new deviceSecret
 *
 * ⚠ Backend requirement: POST /devices/:id/regenerate-secret
 *    Body: { accountPassword: string }
 *    Returns: { deviceId, deviceSecret }
 *
 * Until the backend endpoint is implemented, this shows a clear status.
 */
export function RegenerateSecretPanel({
  deviceId,
  deviceName,
}: RegenerateSecretProps) {
  const [step, setStep] = useState<"idle" | "confirm" | "done">("idle");
  const [password, setPassword] = useState("");
  const [newCredentials, setNewCredentials] = useState<DeviceCredentials | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedSecret, setCopiedSecret] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // TODO: replace with real API call when backend implements the endpoint
  const regenerateMutation = useMutation({
    mutationFn: async (_vars: { deviceId: string; password: string }) => {
      // Placeholder — endpoint not yet implemented on backend
      // return apiClient.post(`/devices/${deviceId}/regenerate-secret`, { accountPassword: password });
      throw new Error(
        "Endpoint POST /devices/:id/regenerate-secret belum diimplementasikan di backend. Tambahkan endpoint ini ke backend terlebih dahulu."
      );
    },
    onSuccess: (res: { data?: DeviceCredentials }) => {
      if (res?.data) {
        setNewCredentials(res.data);
        setStep("done");
        setPassword("");
      }
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : "Failed to regenerate secret");
    },
  });

  async function copy(text: string, type: "id" | "secret") {
    await navigator.clipboard.writeText(text);
    if (type === "id") { setCopiedId(true); setTimeout(() => setCopiedId(false), 2000); }
    else { setCopiedSecret(true); setTimeout(() => setCopiedSecret(false), 2000); }
  }

  return (
    <Card shadow="md" padding="md">
      <Card.Header>
        <Card.Title>Device Credentials</Card.Title>
      </Card.Header>
      <Card.Body>
        {step === "idle" && (
          <div className="space-y-3">
            <div className="border-l-4 border-[#f5c400] pl-3">
              <p className="text-xs font-bold text-black uppercase tracking-widest">
                Device Secret
              </p>
              <p className="text-xs text-[#6b6b6b] mt-1">
                The device secret was shown once at creation and cannot be recovered.
                If it is lost, you can generate a new one — this will disconnect the
                device until you update its firmware with the new secret.
              </p>
            </div>

            <div className="bg-[#f9f9f9] border-2 border-dashed border-[#d9d9d9] px-4 py-3">
              <p className="font-mono text-xs text-[#909090]">
                ████████████████████████████████
              </p>
              <p className="text-[10px] text-[#909090] mt-1 uppercase tracking-widest">
                Hidden — stored as hash only
              </p>
            </div>

            <Button
              variant="danger"
              size="sm"
              onClick={() => { setStep("confirm"); setError(null); }}
            >
              ↺ Regenerate Secret
            </Button>
          </div>
        )}

        {step === "confirm" && (
          <div className="space-y-4">
            <div className="border-2 border-[#e63946] p-4 bg-white shadow-[2px_2px_0px_#e63946]">
              <p className="text-xs font-bold text-[#e63946] uppercase tracking-widest mb-2">
                ⚠ Warning — Destructive Action
              </p>
              <p className="text-xs text-[#6b6b6b]">
                Regenerating the secret for <strong className="text-black">{deviceName}</strong> will
                immediately invalidate the current secret. The device will be unable to connect
                until you update its firmware with the new credentials.
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="regen-password"
                className="text-xs font-bold uppercase tracking-widest text-black"
              >
                Confirm with your account password
              </label>
              <input
                id="regen-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your account password"
                className="w-full px-4 py-2.5 text-sm font-medium bg-white text-black border-2 border-black placeholder:text-[#909090] focus:outline-none focus:ring-3 focus:ring-[#e63946]"
                autoFocus
              />
            </div>

            {error && (
              <div className="border-2 border-[#e63946] p-3" role="alert">
                <p className="text-xs font-bold text-[#e63946] uppercase tracking-wide">
                  ⚠ {error}
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                variant="secondary"
                size="md"
                onClick={() => { setStep("idle"); setPassword(""); setError(null); }}
                disabled={regenerateMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="md"
                loading={regenerateMutation.isPending}
                disabled={!password.trim()}
                onClick={() =>
                  regenerateMutation.mutate({ deviceId, password })
                }
              >
                Regenerate Secret
              </Button>
            </div>
          </div>
        )}

        {step === "done" && newCredentials && (
          <div className="space-y-4">
            <div className="bg-[#f5c400] border-2 border-black p-3">
              <p className="text-xs font-bold uppercase tracking-widest text-black">
                ⚠ Save immediately — shown only once
              </p>
            </div>

            {[
              { label: "Device ID", value: newCredentials.deviceId, type: "id" as const },
              { label: "New Device Secret", value: newCredentials.deviceSecret, type: "secret" as const, mono: true },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b] mb-1">
                  {item.label}
                </p>
                <div className="flex items-center gap-2">
                  <code
                    className={`flex-1 text-xs px-3 py-2 border-2 border-black ${
                      item.type === "secret"
                        ? "bg-[#0d0d0d] text-[#f5c400] break-all"
                        : "bg-[#f9f9f9] text-black"
                    }`}
                  >
                    {item.value}
                  </code>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => copy(item.value, item.type)}
                  >
                    {item.type === "id" && copiedId ? "✓" : item.type === "secret" && copiedSecret ? "✓" : "Copy"}
                  </Button>
                </div>
              </div>
            ))}

            <Button
              variant="primary"
              size="md"
              fullWidth
              onClick={() => { setStep("idle"); setNewCredentials(null); }}
            >
              I have saved the credentials
            </Button>
          </div>
        )}
      </Card.Body>
    </Card>
  );
}
