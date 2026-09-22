# MechaLabs Frontend — Design System & Component Library

This document describes the **Industrial Neo-Brutalism** design system and provides a complete reference for all UI components in the **MechaLabs Frontend**.

---

## 1. Design Language & Aesthetics

The interface is inspired by high-reliability industrial automation consoles, control room instrumentation, and contemporary Neo-Brutalism:

```
┌────────────────────────────────────────────────────────┐
│  NEO-BRUTALISM PRINCIPLES:                             │
│  - Borders: 2px solid black (border-2 border-black)    │
│  - Radius:  0px sharp corners (rounded-none default)   │
│  - Shadows: Hard offset shadows (shadow-[4px_4px_0px]) │
│  - Accent:  Caution Yellow (#f5c400)                   │
│  - Status:  Terminal Red (#e63946) & Green (#2dc653)   │
│  - Type:    Monospace for IDs/data, bold sans labels   │
└────────────────────────────────────────────────────────┘
```

### 1.1 Color Tokens

| Token Name | Hex Code | Purpose / Usage |
|---|---|---|
| **Caution Yellow** | `#f5c400` | Primary brand accent, active tabs, primary action buttons, key highlights |
| **Dark Yellow Hover** | `#e0b200` | Hover state for yellow buttons |
| **Pure Black** | `#000000` | Borders, primary text, dark table headers, hard shadow casting |
| **Terminal Surface** | `#0d0d0d` | Sidebar background, dark code blocks, terminal consoles |
| **Hover Surface** | `#1a1a1a` | Active/hover states within dark sidebar |
| **Subtle Border** | `#2d2d2d` | Dividers within dark surfaces |
| **Neutral Border** | `#d9d9d9` | Secondary cards, inactive tabs, unselected options |
| **Alert Red** | `#e63946` | Danger buttons, delete confirmations, error badges, 403 screen |
| **Online Green** | `#2dc653` | Online device status pill, active WebSocket pulse indicator |
| **Muted Text** | `#6b6b6b` | Timestamps, subtitles, secondary metadata |

### 1.2 Typography
- **Heading & UI Labels**: Sans-serif (`Inter`), uppercase tracking (`uppercase tracking-widest text-[10px] font-bold`).
- **Data & Identifiers**: Monospace (`font-mono`), used for `deviceId`, MQTT keys, tokens, and numeric metrics.

---

## 2. UI Primitives Reference (`src/components/ui/`)

### 2.1 `Button` (`Button.tsx`)
High-contrast button with hard drop-shadows and tactile press animations.

#### Variants
- `primary`: `#f5c400` yellow background, black text, 2px shadow.
- `secondary`: White background, black border, 2px shadow.
- `danger`: `#e63946` red background, white text.
- `ghost`: Transparent background, hover border.

```tsx
import { Button } from "@/components/ui/Button";

<Button variant="primary" size="md" onClick={handleSave}>
  Save Changes
</Button>
<Button variant="danger" size="sm" onClick={handleDelete}>
  Delete Device
</Button>
```

---

### 2.2 `Input` (`Input.tsx`)
Form inputs featuring black borders, bold label headers, and caution yellow focus rings.

```tsx
import { Input } from "@/components/ui/Input";

<Input
  label="Device Name"
  placeholder="e.g. Workshop Milling Machine"
  required
  error={errors.name?.message}
  {...register("name")}
/>
```

---

### 2.3 `Card` (`Card.tsx`)
Card container supporting slots for `Header`, `Title`, `Body`, and `Footer`.

```tsx
import { Card } from "@/components/ui/Card";

<Card shadow="md">
  <Card.Header>
    <Card.Title>Machine Telemetry</Card.Title>
  </Card.Header>
  <Card.Body>
    <p className="text-sm">Real-time metrics stream here...</p>
  </Card.Body>
</Card>
```

---

### 2.4 `Badge` (`Badge.tsx`)
Pill badges for status, data types, and roles.

```tsx
import { Badge } from "@/components/ui/Badge";

<Badge variant="success">ONLINE</Badge>
<Badge variant="neutral">OFFLINE</Badge>
<Badge variant="warning">ADMIN</Badge>
```

---

### 2.5 `ConfirmDialog` (`ConfirmDialog.tsx`)
Modal dialog for destructive operations (e.g. deleting devices or users).

```tsx
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

<ConfirmDialog
  isOpen={isDeleting}
  title="Delete Device"
  message="Are you sure? All stored telemetry will be lost."
  confirmLabel="Confirm Delete"
  variant="danger"
  onConfirm={handleDelete}
  onCancel={() => setIsDeleting(false)}
/>
```

---

### 2.6 `Toast` (`Toast.tsx`)
Floating brutalist toast notification provider with auto-dismiss.

```tsx
import { useToast } from "@/components/ui/Toast";

function MyComponent() {
  const { success, error, info } = useToast();

  const onAction = () => {
    success("Device credentials rotated successfully");
  };
}
```

---

### 2.7 `States` (`States.tsx`)
Consistent UI placeholders for asynchronous operations:
- `<LoadingState message="Loading devices..." />`
- `<EmptyState title="No Devices" message="Register your first machine to begin." />`
- `<ErrorState message="Failed to communicate with API." onRetry={refetch} />`

---

## 3. Domain Components Reference

### 3.1 Device Management (`src/components/devices/`)

#### `DeviceForm.tsx`
Form modal for creating and updating devices. Includes client-side Zod validation for device name, description, and optional hardware ID formatting.

#### `CredentialsBanner.tsx`
One-time security banner displayed immediately after device creation.
- Features one-click clipboard copying for both `deviceId` and `deviceSecret`.
- Displays prominent warning that `deviceSecret` is never stored in plaintext and cannot be displayed again.

#### `RegenerateSecretPanel.tsx`
Security widget located in device settings.
- Prompts for account password verification before calling `POST /devices/:id/regenerate-secret`.
- Displays newly issued secret once with copy button.

---

### 3.2 Admin Components (`src/components/admin/`)

#### `AdminDevicesTable.tsx`
Global device registry for administrators.
- Supports dual search (by name, ID, or owner email) and status filtering (`ALL`, `ONLINE`, `OFFLINE`).
- Lists owner details and provides direct **Manage ↗** links to `/devices/:id`.

#### `CreateUserModal.tsx`
Admin-only modal for creating users with specific roles and passwords directly from the panel.

#### `DeleteUserModal.tsx`
Admin confirmation modal for deleting users. Warns of cascading device deletion and disallows deleting the logged-in admin.

#### `UserDevicesModal.tsx`
Modal drawer showing all devices belonging to a chosen user, with direct link to view their telemetry and datastreams.

#### `NotAdminAccess.tsx`
Industrial 403 Access Denied screen shown when non-admin users attempt to access `/admin`.
