"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { Device } from "@/types/device.types";

// ─── Schema ──────────────────────────────────────────────────────────────────

const deviceSchema = z.object({
  deviceId: z
    .string()
    .regex(/^[a-zA-Z0-9_-]*$/, "Only letters, numbers, hyphens, underscores")
    .min(3, "Min 3 characters")
    .max(64, "Max 64 characters")
    .optional()
    .or(z.literal("")),
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name too long"),
  description: z.string().max(255, "Description too long").optional(),
  firmwareVersion: z.string().max(50, "Too long").optional(),
});

type DeviceFormValues = z.infer<typeof deviceSchema>;

// ─── Props ────────────────────────────────────────────────────────────────────

interface DeviceFormProps {
  defaultValues?: Partial<Device>;
  onSubmit: (values: DeviceFormValues) => Promise<void>;
  onCancel?: () => void;
  isEdit?: boolean;
  serverError?: string | null;
}

// ─── Component ───────────────────────────────────────────────────────────────

export function DeviceForm({
  defaultValues,
  onSubmit,
  onCancel,
  isEdit = false,
  serverError,
}: DeviceFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DeviceFormValues>({
    resolver: zodResolver(deviceSchema),
    defaultValues: {
      deviceId: defaultValues?.deviceId ?? "",
      name: defaultValues?.name ?? "",
      description: defaultValues?.description ?? "",
      firmwareVersion: defaultValues?.firmwareVersion ?? "",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {/* Custom Device ID (create only) */}
      {!isEdit && (
        <Input
          id="device-id"
          label="Device ID"
          type="text"
          placeholder="ESP32-DEVICE-001 (auto-generated if empty)"
          hint="Optional. Leave blank to auto-generate. Alphanumeric, hyphens, underscores."
          error={errors.deviceId?.message}
          {...register("deviceId")}
        />
      )}

      <Input
        id="device-name"
        label="Device Name"
        type="text"
        placeholder="My ESP32 Node"
        required
        error={errors.name?.message}
        {...register("name")}
      />

      <Input
        id="device-description"
        label="Description"
        type="text"
        placeholder="Short description of this device"
        error={errors.description?.message}
        {...register("description")}
      />

      <Input
        id="device-firmware"
        label="Firmware Version"
        type="text"
        placeholder="1.0.0"
        error={errors.firmwareVersion?.message}
        {...register("firmwareVersion")}
      />

      {/* Server error */}
      {serverError && (
        <div
          className="border-2 border-[#e63946] bg-white p-3 shadow-[2px_2px_0px_#e63946]"
          role="alert"
        >
          <p className="text-xs font-bold text-[#e63946] uppercase tracking-wide">
            ⚠ {serverError}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={isSubmitting}
          fullWidth={!onCancel}
        >
          {isEdit ? "Save Changes" : "Create Device"}
        </Button>
      </div>
    </form>
  );
}

export type { DeviceFormValues };
