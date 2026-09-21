"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { Datastream, DataType, DatastreamCategory, DatastreamDirection } from "@/types/device.types";

// ─── Schema ──────────────────────────────────────────────────────────────────

const DATA_TYPES: DataType[] = ["DOUBLE", "INTEGER", "BOOLEAN", "STRING"];
const CATEGORIES: DatastreamCategory[] = ["SENSOR", "ACTUATOR", "CUSTOM"];
const DIRECTIONS: DatastreamDirection[] = ["READ", "WRITE", "READ_WRITE"];

const datastreamSchema = z
  .object({
    key: z
      .string()
      .min(1, "Key is required")
      .max(64, "Max 64 characters")
      .regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers, underscores"),
    name: z.string().min(1, "Name is required").max(100, "Name too long"),
    dataType: z.enum(["DOUBLE", "INTEGER", "BOOLEAN", "STRING"] as const),
    unit: z.string().max(32, "Unit too long").optional(),
    category: z.enum(["SENSOR", "ACTUATOR", "CUSTOM"] as const),
    direction: z.enum(["READ", "WRITE", "READ_WRITE"] as const),
    minValue: z.string().optional(),
    maxValue: z.string().optional(),
    isActive: z.boolean().optional(),
  });

type DatastreamFormValues = z.infer<typeof datastreamSchema>;

// ─── Props ────────────────────────────────────────────────────────────────────

interface DatastreamFormProps {
  defaultValues?: Partial<Datastream>;
  onSubmit: (values: DatastreamFormValues) => Promise<void>;
  onCancel?: () => void;
  isEdit?: boolean;
  serverError?: string | null;
}

// ─── Select component ─────────────────────────────────────────────────────────

function Select({
  label,
  id,
  error,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-bold uppercase tracking-widest text-black"
      >
        {label}
        {props.required && <span className="text-[#e63946] ml-1">*</span>}
      </label>
      <select
        id={id}
        className="px-4 py-2.5 text-sm font-medium bg-white text-black border-2 border-black focus:outline-none focus:ring-3 focus:ring-[#f5c400] cursor-pointer"
        {...props}
      >
        {children}
      </select>
      {error && (
        <p className="text-xs font-bold text-[#e63946] uppercase tracking-wide">
          ⚠ {error}
        </p>
      )}
    </div>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export function DatastreamForm({
  defaultValues,
  onSubmit,
  onCancel,
  isEdit = false,
  serverError,
}: DatastreamFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<DatastreamFormValues>({
    resolver: zodResolver(datastreamSchema),
    defaultValues: {
      key: defaultValues?.key ?? "",
      name: defaultValues?.name ?? "",
      dataType: defaultValues?.dataType ?? "DOUBLE",
      unit: defaultValues?.unit ?? "",
      category: defaultValues?.category ?? "SENSOR",
      direction: defaultValues?.direction ?? "READ",
      minValue: defaultValues?.minValue != null ? String(defaultValues.minValue) : "",
      maxValue: defaultValues?.maxValue != null ? String(defaultValues.maxValue) : "",
      isActive: defaultValues?.isActive ?? true,
    },
  });

  const dataType = watch("dataType");
  const showRange = dataType === "DOUBLE" || dataType === "INTEGER";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {/* Key (create only) */}
      {!isEdit && (
        <Input
          id="ds-key"
          label="Key"
          type="text"
          placeholder="temperature_1, motor_rpm, relay_1"
          hint="Unique identifier. Alphanumeric + underscore only."
          required
          error={errors.key?.message}
          {...register("key")}
        />
      )}
      {isEdit && defaultValues?.key && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b6b6b]">Key</p>
          <code className="text-sm font-mono bg-[#f9f9f9] border-2 border-[#d9d9d9] px-3 py-2 block text-black">
            {defaultValues.key}
          </code>
          <p className="text-[10px] text-[#909090] mt-1">Key cannot be changed after creation.</p>
        </div>
      )}

      <Input
        id="ds-name"
        label="Display Name"
        type="text"
        placeholder="Temperature Sensor 1"
        required
        error={errors.name?.message}
        {...register("name")}
      />

      <div className="grid grid-cols-2 gap-4">
        {/* Data Type */}
        <Select
          id="ds-datatype"
          label="Data Type"
          required
          disabled={isEdit}
          error={errors.dataType?.message}
          {...register("dataType")}
        >
          {DATA_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </Select>

        {/* Unit */}
        <Input
          id="ds-unit"
          label="Unit"
          type="text"
          placeholder="°C, RPM, V, %, ..."
          hint="Optional physical unit"
          error={errors.unit?.message}
          {...register("unit")}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Category */}
        <Select
          id="ds-category"
          label="Category"
          required
          error={errors.category?.message}
          {...register("category")}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </Select>

        {/* Direction */}
        <Select
          id="ds-direction"
          label="Direction"
          required
          error={errors.direction?.message}
          {...register("direction")}
        >
          {DIRECTIONS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </Select>
      </div>

      {/* Min / Max (numeric types only) */}
      {showRange && (
        <div className="grid grid-cols-2 gap-4">
          <Input
            id="ds-min"
            label="Min Value"
            type="number"
            placeholder="0"
            hint="Optional"
            error={errors.minValue?.message}
            {...register("minValue")}
          />
          <Input
            id="ds-max"
            label="Max Value"
            type="number"
            placeholder="100"
            hint="Optional"
            error={errors.maxValue?.message}
            {...register("maxValue")}
          />
        </div>
      )}

      {/* isActive (edit only) */}
      {isEdit && (
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="ds-active"
            className="w-4 h-4 border-2 border-black accent-[#f5c400]"
            {...register("isActive")}
          />
          <label
            htmlFor="ds-active"
            className="text-sm font-bold uppercase tracking-widest text-black cursor-pointer"
          >
            Active
          </label>
        </div>
      )}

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
          {isEdit ? "Save Changes" : "Create Datastream"}
        </Button>
      </div>
    </form>
  );
}

export type { DatastreamFormValues };
