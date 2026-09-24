# MechaLabs Frontend — Pages & Routes Catalog

This document details every page, route, navigation path, and interaction available in the **MechaLabs Cloud Frontend Application**.

---

## 1. Route Summary Matrix

| URL Route | Page Name | Access Level | Description | Key Components |
|---|---|---|---|---|
| `/` | Landing Page | Public | Brand landing page, platform overview, CTA buttons | Hero, Features, Link buttons |
| `/login` | Authentication | Public (Guest) | Login with email & password | Form, JWT Handler |
| `/register` | Registration | Public (Guest) | Account registration | Form, Validation |
| `/dashboard` | System Dashboard | Authenticated | High-level metrics, device fleet health, recent telemetry | StatCards, SystemStatus, DeviceList |
| `/devices` | Device Fleet | Authenticated | Table & grid view of user devices, search, add device modal | DeviceForm, CredentialsBanner |
| `/devices/:id` | Device Command Center | Authenticated (Owner/Admin) | Deep inspection: Overview, Datastreams, Telemetry, Commands, Secret Rotation | DatastreamForm, Recharts, RegenerateSecretPanel |
| `/monitoring` | Live Stream Monitor | Authenticated | Live WebSocket telemetry feed, device subscription, pause/play buffer | WS Feed, StreamFilter, JSON Viewer |
| `/admin` | Admin Control Center | ADMIN Only | Platform management: Overview, Users CRUD, User Devices, Global Devices, Roles | AdminDevicesTable, CreateUserModal, DeleteUserModal, UserDevicesModal, NotAdminAccess |
| `/settings` | Settings & Account | Authenticated | Profile info, roles, active token viewer, logout | ProfileCard, SessionDetails |
| `/help` | Developer & Hardware Docs | Authenticated | Hardware integration guides, ESP32 snippets, MQTT topics reference | CodeBlock, CopyButton, DocSection |

---

## 2. Detailed Route Specifications

### 2.1 Public & Authentication Routes

#### `/` — Landing Page
- **Path**: `app/page.tsx`
- **Purpose**: Welcomes unauthenticated visitors with an industrial brutalist showcase of the MechaLabs IoT Cloud.
- **Behavior**: Provides immediate links to `/login` and `/register`. If the user is already authenticated, they can proceed directly into the dashboard.

#### `/login` — Sign In
- **Path**: `app/(auth)/login/page.tsx`
- **Payload**: `{ email: string, password: string }`
- **Flow**:
  1. Submits to `POST /auth/login`.
  2. Stores `accessToken` in memory and `refreshToken` in `localStorage`.
  3. Fetches user details with `GET /auth/me` to populate permissions.
  4. Redirects to `/dashboard`.

#### `/register` — Sign Up
- **Path**: `app/(auth)/register/page.tsx`
- **Payload**: `{ firstName: string, lastName: string, email: string, password: string }`
- **Flow**: Submits to `POST /auth/register`, immediately provisions account with default `USER` role, and redirects to dashboard.

---

### 2.2 Core Dashboard Routes

#### `/(dashboard)/dashboard` — System Overview
- **Path**: `app/(dashboard)/dashboard/page.tsx`
- **Features**:
  - **KPI Cards**: Total Devices, Online Now, Total Telemetry Records, Actuator Commands.
  - **System Status Indicator**: Health status of API, Database, and InfluxDB time-series engine.
  - **Quick Action Bar**: Fast registration shortcut to `/devices?new=1`.
  - **Recent Devices Preview**: Table of the latest 5 registered machines.

#### `/(dashboard)/devices` — Device Fleet Management
- **Path**: `app/(dashboard)/devices/page.tsx`
- **Features**:
  - **Fleet Search & Filter**: Filter by device name, hardware ID, or status (`ONLINE`, `OFFLINE`).
  - **Add Device Modal**: Opens via button or `?new=1` query parameter.
  - **One-Time Credentials Banner**: Displays the freshly generated `deviceSecret` in plaintext upon creation (with clipboard copy and warning that it cannot be recovered).
  - **Quick Action Links**: Edit device metadata, view device details, or delete device.

---

### 2.3 Device Command Center (`/devices/[id]`)

- **Path**: `app/(dashboard)/devices/[id]/page.tsx`
- **Navigation Tabs**:
  
#### Tab 1: Overview
- Displays hardware specs: `deviceId`, `name`, `description`, `firmwareVersion`, `createdAt`, and `lastSeenAt`.
- Real-time online/offline badge connected to WebSocket status events.
- **Secret Rotation Panel** (`RegenerateSecretPanel.tsx`):
  - Allows rotating device MQTT credentials.
  - Requires user account password re-verification for security.
  - Displays the new plaintext secret once.

#### Tab 2: Datastreams
- Schema editor for IoT data points.
- **Supported Data Types**: `DOUBLE`, `INTEGER`, `BOOLEAN`, `STRING`.
- **Supported Categories**: `SENSOR`, `ACTUATOR`, `CUSTOM`.
- **Supported Directions**: `READ`, `WRITE`, `READ_WRITE`.
- Allows creating, editing, and deleting datastream keys used in MQTT payloads.

#### Tab 3: Telemetry Charts
- Queries time-series data from backend InfluxDB.
- **Real-Time Live Sync**: Menggunakan hook useDeviceWS yang mendengarkan event 'telemetry.updated' untuk otomatis menginvalidasi cache TanStack Query tanpa reload halaman, serta dilengkapi dengan fallback polling otomatis setiap 5 detik (refetchInterval: 5000).
- **Time Range Selector**: `1 Hour`, `6 Hours`, `24 Hours`, `7 Days`, `30 Days`.
- **Interactive Recharts Component**: Visualizes sensor readings with tooltips, min/max guides, and timestamp axes.
- **Raw Data Table**: Tabular view of chronological timestamps and values with CSV/JSON export capability.

#### Tab 4: Commands (Actuator Control)
- Send commands directly to hardware actuators via MQTT downstream.
- History table displaying command dispatch state (`PENDING`, `SENT`, `SUCCESS`, `FAILED`, `TIMEOUT`).
- Auto-polling every 5 seconds to update command execution status.

---

### 2.4 Live Monitoring (`/monitoring`)

- **Path**: `app/(dashboard)/monitoring/page.tsx`
- **Purpose**: Real-time WebSocket event visualizer.
- **Features**:
  - Device Selector: Listen to any specific device or all devices.
  - Live Feed Log: Real-time incoming payloads with timestamps and color-coded status badges.
  - Buffer Control: Pause live scrolling to inspect specific payloads without dropping incoming events.
  - JSON Formatter: Expandable view of nested telemetry metrics.

---

### 2.5 Admin Control Center (`/admin`)

- **Path**: `app/(dashboard)/admin/page.tsx`
- **Security**: Guarded by `user?.role === "ADMIN"`. Non-admins see `NotAdminAccess` (403 screen).
- **Navigation Tabs**:

#### Tab 1: Overview
- Global platform statistics: Total Users, Active Users, Total Registered Devices, Online Devices.
- Recent platform activity preview.

#### Tab 2: Users (Full CRUD & Device Inspector)
- **User Search**: Search users by name or email.
- **Create User Modal** (`CreateUserModal.tsx`): Form to register new users with email, password, and custom role assignment.
- **Role Assignment**: Inline dropdown to switch roles (`ADMIN`, `OPERATOR`, `VIEWER`).
- **Toggle Active**: One-click activate/deactivate button.
- **Delete User Modal** (`DeleteUserModal.tsx`): Permanently deletes user with cascading deletion of their devices in a database transaction.
- **Inspect User Devices** (`UserDevicesModal.tsx`):
  - Click `Devices` on any user row.
  - Modal pops up showing all devices owned by that specific user.
  - Includes a direct **Manage & Telemetry ↗** button that opens `/devices/[id]` for that device.

#### Tab 3: Devices (Global Platform Registry)
- Global registry powered by `AdminDevicesTable.tsx`.
- Lists all devices across all platform accounts.
- Filter by status (`ALL`, `ONLINE`, `OFFLINE`) or search by owner email, device ID, or device name.
- Direct **Manage ↗** button linking into `/devices/:id` where administrators have full CRUD and control permissions.

#### Tab 4: Roles & Permissions
- Complete reference table of platform roles, user counts per role, and assigned RBAC permissions (`DEVICE_READ`, `DEVICE_CREATE`, `DEVICE_CONTROL`, `USER_MANAGE`, etc.).

---

### 2.6 Developer & Hardware Documentation (`/help`)

- **Path**: `app/(dashboard)/help/page.tsx`
- **Purpose**: On-demand documentation for embedded engineers and developers connecting hardware to MechaLabs Cloud.
- **Content**:
  - **ESP32 & Arduino C++ Guide**: Complete code template using `PubSubClient` and `WiFiClientSecure`, including WiFi connection, TLS configuration, MQTT authentication, telemetry publish loops, and command callbacks.
  - **MQTT Topics Reference**: Comprehensive breakdown of publish topics (`v1/devices/{id}/telemetry`) and subscription topics (`v1/devices/{id}/commands`).
  - **Copy-to-Clipboard**: Quick copy buttons for all code examples and configuration variables.
