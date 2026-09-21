# MechaLabs Frontend — Minimal Implementation Plan

## 1. Scope

Backend sudah tersedia.

Frontend bertugas sebagai **Web CMS minimal** untuk mengakses backend MechaLabs melalui:

- REST API
- WebSocket realtime

Frontend tidak membuat logic backend, database, MQTT, atau authentication server.

Backend API base URL:

```text
http://localhost:3001/api/v1
```

WebSocket:

```text
ws://localhost:3001/ws?token=<access_token>
```

API contract yang digunakan mengikuti `API_ROUTES.md`.

---

# 2. Tech Stack

## Core

- **Next.js** (App Router)
- **TypeScript**
- **React**
- **Tailwind CSS**

## Data & API

- **RESTful API**
- **Native `fetch`** for HTTP requests
- **TanStack Query** for server-state fetching, caching, mutations, and invalidation
- **Zod** for client-side request/form validation
- **Native WebSocket** for realtime updates

> Do NOT use Axios.

Create one centralized API client/helper around `fetch` so authentication headers, JSON handling, token refresh, and error normalization are not duplicated.

## Forms

- **React Hook Form**
- **Zod**

## Charts / Visualization

Use a chart library suitable for React/Next.js:

- **Recharts** for line/bar/area charts
- **Gauge visualization** for current values
- Responsive charts for telemetry history and realtime monitoring

Required chart types for MVP:

- Line chart → telemetry trends
- Area chart → realtime signal visualization
- Bar chart → device/datastream comparison
- Gauge/card visualization → current sensor value

Charts must support fully custom datastreams. Do not hard-code `temperature`, `humidity`, `lux`, etc.

## UI / Design

The entire frontend uses **Neo-Brutalism**.

Design principles:

- 0px border radius / sharp corners
- 2px solid black borders
- Hard black shadows, no blur
- High-contrast colors
- Stark White
- Absolute Black
- Caution Yellow
- Strong typography
- Dense/strict grid
- Functional industrial dashboard appearance
- Clear hover/active/pressed states
- Buttons/cards visually move when pressed

The visual language should match the existing MechaLabs Android design direction.

## Realtime

- Native WebSocket
- Centralized WebSocket manager
- Server events:
  - `telemetry.updated`
  - `device.status`
  - `command.updated`

## Development

- ESLint
- Prettier
- Vitest
- Playwright for critical browser flows (optional initially)

Keep the frontend simple. Do not introduce Redux unless state complexity actually requires it.

---

# 3. Minimal Page Structure

```text
/
├── Landing
│
├── /login
├── /register
│
└── authenticated
    ├── /dashboard
    ├── /devices
    ├── /devices/:id
    ├── /devices/:id/datastreams
    ├── /devices/:id/telemetry
    ├── /devices/:id/commands
    ├── /monitoring
    ├── /settings
    └── /help
```

For MVP, prioritize:

```text
/login
/register
/dashboard
/devices
/devices/:id
/devices/:id/datastreams
/devices/:id/telemetry
/devices/:id/commands
/monitoring
```

Landing, Settings, and Help can be basic pages initially.

---

# 4. Global Frontend Architecture

```text
src/
├── app/
│   ├── router/
│   ├── providers/
│   └── guards/
│
├── pages/
│   ├── landing/
│   ├── auth/
│   ├── dashboard/
│   ├── devices/
│   ├── datastreams/
│   ├── telemetry/
│   ├── commands/
│   ├── monitoring/
│   ├── settings/
│   └── help/
│
├── components/
│   ├── layout/
│   ├── ui/
│   ├── devices/
│   ├── datastreams/
│   ├── telemetry/
│   └── commands/
│
├── features/
│   ├── auth/
│   ├── devices/
│   ├── datastreams/
│   ├── telemetry/
│   └── commands/
│
├── api/
│   ├── client.ts
│   ├── auth.api.ts
│   ├── users.api.ts
│   ├── devices.api.ts
│   ├── datastreams.api.ts
│   ├── telemetry.api.ts
│   └── commands.api.ts
│
├── realtime/
│   └── websocket.ts
│
├── hooks/
├── types/
├── utils/
└── styles/
```

Rule:

```text
Page
 ↓
Feature / Hook
 ↓
API service
 ↓
REST API
```

Pages must not call Axios/Fetch directly.

---

# 5. Authentication

## `/login`

UI:

- email
- password
- login button
- loading state
- validation errors
- API errors
- link to register

API:

```text
POST /api/v1/auth/login
```

Store access/refresh authentication securely according to the chosen frontend strategy.

After login:

```text
/login
  ↓
/dashboard
```

---

## `/register`

UI:

- first name
- last name
- email
- password
- confirm password
- register button

API:

```text
POST /api/v1/auth/register
```

After success:

```text
/register
  ↓
/dashboard
```

---

## Session

Use:

```text
POST /api/v1/auth/refresh
GET  /api/v1/auth/me
POST /api/v1/auth/logout
```

Create:

```text
AuthProvider
useAuth()
ProtectedRoute
```

The frontend must know:

```text
user
role
permissions
accessToken state
authenticated state
```

Use `/auth/me` as the source of current user/permission information.

---

# 6. API Client

Create one shared API client.

Responsibilities:

- base URL
- Authorization header
- JSON headers
- error normalization
- token refresh
- retry only when appropriate

Do not duplicate HTTP configuration across pages.

API modules:

```text
auth.api.ts
users.api.ts
devices.api.ts
datastreams.api.ts
telemetry.api.ts
commands.api.ts
```

---

# 7. Permission-Based UI

Use backend permissions to control UI.

Examples:

```text
DEVICE_READ
DEVICE_CREATE
DEVICE_UPDATE
DEVICE_DELETE
DEVICE_CONTROL
DATASTREAM_READ
DATASTREAM_MANAGE
TELEMETRY_READ
COMMAND_READ
COMMAND_CREATE
USER_MANAGE
```

Examples:

- Hide Add Device if no `DEVICE_CREATE`
- Hide Delete Device if no `DEVICE_DELETE`
- Hide command controls if no `DEVICE_CONTROL` / `COMMAND_CREATE`
- Hide user management if no `USER_MANAGE`

Do not treat frontend permission checks as security. Backend remains authoritative.

---

# 8. Main Layout

Authenticated layout:

```text
┌───────────────────────────────────────────────┐
│ MECHALABS                                    │
├──────────────┬────────────────────────────────┤
│ Dashboard    │                                │
│ Devices      │         PAGE CONTENT           │
│ Monitoring   │                                │
│ Settings     │                                │
│ Help         │                                │
│              │                                │
│ User         │                                │
│ Logout       │                                │
└──────────────┴────────────────────────────────┘
```

Responsive:

- Desktop: sidebar
- Tablet: collapsible sidebar
- Mobile: compact navigation

---

# 9. Dashboard — `/dashboard`

Purpose: system overview.

The dashboard must follow the MechaLabs Neo-Brutalism visual system:
- sharp 0px corners
- black 2px borders
- hard shadows
- high-contrast industrial layout
- strict grid / bento-style cards

Display:

### Device stats

- total devices
- online
- offline
- unknown

### Recent devices

- device name
- status
- last seen

### Recent telemetry

- latest values
- recent chart

### Quick actions

- Add device
- Open devices
- Monitoring

For the minimal version, calculate dashboard data from existing APIs rather than creating new backend endpoints.

Use:

```text
GET /api/v1/devices?skip=0&take=...
GET /api/v1/devices/:id/datastreams
GET /api/v1/devices/:id/telemetry
```

Do not invent missing API endpoints.

---

# 10. Devices — `/devices`

Purpose: device management.

Display:

- device name
- device ID
- status
- firmware version
- last seen
- actions

Features:

- search
- pagination
- open detail
- add device
- edit device
- delete device

APIs:

```text
GET    /api/v1/devices
POST   /api/v1/devices
PATCH  /api/v1/devices/:id
DELETE /api/v1/devices/:id
```

Use `skip` and `take` because this is the backend contract.

---

# 11. Device Detail — `/devices/:id`

Purpose: central page for one device.

Sections:

### Device information

- name
- device ID
- description
- firmware
- owner
- status
- last seen

### Quick telemetry

Show latest known values when available.

### Quick controls

Show writable datastreams.

### Navigation

```text
Overview
Datastreams
Telemetry
Commands
```

API:

```text
GET   /api/v1/devices/:id
GET   /api/v1/devices/:deviceId/datastreams
GET   /api/v1/devices/:deviceId/telemetry
GET   /api/v1/devices/:deviceId/commands
```

---

# 12. Datastreams — `/devices/:id/datastreams`

Purpose: configure generic sensors/actuators.

Datastreams are fully custom.

Display:

```text
Key
Name
Data Type
Unit
Category
Direction
Range
Active
```

Examples:

```text
temperature | DOUBLE | °C  | SENSOR
motor_rpm   | DOUBLE | RPM | SENSOR
relay_1     | BOOLEAN|     | ACTUATOR
custom_01   | DOUBLE | index | CUSTOM
```

APIs:

```text
GET    /api/v1/devices/:deviceId/datastreams
GET    /api/v1/devices/:deviceId/datastreams/:key
POST   /api/v1/devices/:deviceId/datastreams
PATCH  /api/v1/devices/:deviceId/datastreams/:key
DELETE /api/v1/devices/:deviceId/datastreams/:key
```

Form:

- key
- name
- data type
- unit
- category
- direction
- min value
- max value

Do not hard-code temperature/humidity/lux as required options.

---

# 13. Telemetry — `/devices/:id/telemetry`

Purpose: historical data analysis and visualization.

The page must prioritize charts first, with the raw data table as a secondary view.

Controls:

- datastream selector
- time range
- from
- to
- limit

Presets:

```text
1H
24H
7D
30D
Custom
```

API:

```text
GET /api/v1/devices/:deviceId/telemetry
```

Query:

```text
datastream
from
to
limit
```

Display:

### Current Value Cards

Use datastream metadata from the backend:

```text
Name
Current Value
Unit
Status
```

Example:

```text
Main Motor Speed
1450 RPM
```

### Line Chart

Primary chart for telemetry history.

Requirements:

- responsive
- selectable datastream
- time-based X axis
- value Y axis
- tooltip
- legend
- loading state
- empty state
- error state

### Area Chart

Use for selected realtime/history signals where filled visualization improves readability.

### Bar Chart

Use when comparing multiple datastreams/devices where the values are compatible.

### Gauge / Visual Meter

Use for the current value of suitable numeric datastreams.

The chart system must be generic and driven by:

```text
datastream.key
datastream.name
datastream.unit
datastream.dataType
```

Do not hard-code sensor names.

### Data Table

Secondary view:

```text
Time
Datastream
Value
Unit
Device
```

Backend values come from InfluxDB through the REST API. Frontend must never access InfluxDB directly.

---

# 14. Commands — `/devices/:id/commands`

Purpose: control devices and inspect command history.

## Command form

Read writable datastream metadata first.

For example:

```text
relay_1
BOOLEAN
WRITE
```

Render an appropriate input:

```text
BOOLEAN → switch
INTEGER → number input
DOUBLE → number input/slider
STRING → text input
```

Send:

```text
POST /api/v1/devices/:deviceId/commands
```

Payload:

```json
{
  "datastream": "relay_1",
  "value": true
}
```

## Command history

API:

```text
GET /api/v1/devices/:deviceId/commands
GET /api/v1/devices/:deviceId/commands/:commandId
```

Statuses:

```text
PENDING
SENT
SUCCESS
FAILED
TIMEOUT
```

---

# 15. Real-Time Monitoring — `/monitoring`

Purpose: monitor multiple devices simultaneously.

Use WebSocket:

```text
ws://localhost:3000/ws?token=<access_token>
```

Flow:

```text
Connect
 ↓
Authenticate
 ↓
Subscribe to device
 ↓
Receive telemetry.updated
 ↓
Update UI
```

Subscribe:

```json
{
  "type": "subscribe",
  "deviceId": "ESP32-DEVICE-001"
}
```

Unsubscribe:

```json
{
  "type": "unsubscribe"
}
```

Handle:

```text
telemetry.updated
```

Minimal UI:

```text
Device Grid
 ├── Device status
 ├── Latest telemetry
 └── Connection indicator
```

Do not build drag-and-drop dashboard layout in the first version.

---

# 16. Settings — `/settings`

Minimal version:

### Profile

Use:

```text
GET /api/v1/auth/me
```

Display:

- name
- email
- role
- permissions

### Account

- logout
- basic preferences

Do not implement advanced organization settings because no corresponding API exists in the current backend contract.

---

# 17. Help — `/help`

Keep simple.

Sections:

- Getting Started
- Add Device
- Configure Datastream
- Read Telemetry
- Send Command
- MQTT/ESP32 setup
- Troubleshooting

Static frontend content is enough for MVP.

---

# 18. Landing — `/`

Keep lightweight:

- MechaLabs branding
- Short value proposition
- BLE + Cloud concept
- Monitoring
- Device control
- Login CTA
- Register CTA

No advanced CMS or marketing system is required.

---

# 19. Reusable Components

Build only reusable components that are actually used. All components must follow the Neo-Brutalism design system.


```text
AppShell
Sidebar
Topbar
ProtectedRoute
PermissionGate

DeviceCard
DeviceStatusBadge
DeviceTable
DeviceForm

DatastreamTable
DatastreamForm
DatastreamValue

TelemetryChart
TelemetryTable
TimeRangePicker

CommandForm
CommandStatusBadge
CommandTable

LoadingState
EmptyState
ErrorState
ConfirmDialog
Toast
```

Avoid creating a huge design system before the MVP works.

---

# 20. API → Page Mapping

| API | Frontend usage |
|---|---|
| `GET /health` | app health/debug only |
| `POST /auth/register` | Register |
| `POST /auth/login` | Login |
| `POST /auth/refresh` | Session refresh |
| `POST /auth/logout` | Logout |
| `GET /auth/me` | Auth/session/profile |
| `POST /devices` | Add device |
| `GET /devices` | Dashboard + Devices |
| `GET /devices/:id` | Device Detail |
| `PATCH /devices/:id` | Edit Device |
| `DELETE /devices/:id` | Delete Device |
| `GET /devices/:deviceId/datastreams` | Device Detail + Datastreams |
| `POST /devices/:deviceId/datastreams` | Add Datastream |
| `GET /devices/:deviceId/datastreams/:key` | Datastream Detail/Edit |
| `PATCH /devices/:deviceId/datastreams/:key` | Edit Datastream |
| `DELETE /devices/:deviceId/datastreams/:key` | Delete Datastream |
| `GET /devices/:deviceId/telemetry` | Telemetry page + Dashboard |
| `POST /devices/:deviceId/commands` | Command Center |
| `GET /devices/:deviceId/commands` | Command History |
| `GET /devices/:deviceId/commands/:commandId` | Command Detail |
| WebSocket | Monitoring + realtime device/telemetry/command updates |

The API contract includes authentication, device, datastream, telemetry, command, and WebSocket endpoints; use those existing endpoints rather than inventing frontend-specific backend routes. fileciteturn0file0L14-L21

---

# 21. Frontend State Strategy

Use:

### TanStack Query

For server state:

- devices
- datastreams
- telemetry
- commands
- current user

### Local React state

For:

- modal open/close
- form state
- selected device
- chart UI
- filters

### WebSocket state

Use a small centralized realtime manager.

Do not duplicate WebSocket connections across every page.

---

# 22. Error / Loading / Empty States

Every API-driven page must have:

```text
Loading
Success
Empty
Error
```

Example:

```text
Loading devices...

No devices found
[ Add Device ]

Failed to load devices
[ Retry ]
```

Handle backend error format:

```json
{
  "success": false,
  "error": {
    "code": "DEVICE_NOT_FOUND",
    "message": "The requested resource was not found"
  }
}
```

Do not show raw server stack traces.

---

# 23. Phase-by-Phase Implementation

## Phase 1 — Frontend Foundation

Implement:

- Vite + React + TypeScript
- Tailwind
- routing
- layout
- API client
- environment config
- global error handling
- TanStack Query
- basic reusable UI

Checkpoint:

```text
Landing
Login
Register
Dashboard shell
Sidebar
```

---

## Phase 2 — Authentication

Implement:

- login
- register
- token handling
- refresh
- logout
- `/auth/me`
- ProtectedRoute
- PermissionGate

Checkpoint:

```text
Register
 ↓
Login
 ↓
Dashboard
 ↓
Refresh page
 ↓
Still authenticated
```

---

## Phase 3 — Device Management

Implement:

- device list
- pagination
- add device
- edit device
- delete device
- detail page
- permissions

APIs:

```text
GET
POST
PATCH
DELETE /devices
```

Checkpoint:

CRUD a real device from the frontend.

---

## Phase 4 — Datastream Management

Implement:

- datastream list
- create
- edit
- delete
- generic data types
- custom unit
- category
- direction
- min/max

Checkpoint:

Create:

```text
temperature
motor_rpm
custom_01
```

without frontend code changes.

---

## Phase 5 — Telemetry

Implement:

- datastream selector
- date/time filters
- 1H/24H/7D/30D presets
- line chart
- table
- loading/error/empty states

Checkpoint:

View real telemetry from InfluxDB through REST API.

---

## Phase 6 — Commands

Implement:

- writable datastream detection
- dynamic input by data type
- send command
- command history
- command status
- retry UI only where appropriate

Checkpoint:

Control a real ESP32 relay/LED.

---

## Phase 7 — WebSocket Monitoring

Implement:

- one authenticated WebSocket manager
- subscribe/unsubscribe
- live telemetry
- device status
- command status

Checkpoint:

A telemetry update from ESP32 appears in the UI without page refresh.

---

## Phase 8 — Dashboard

Combine existing features:

- device counts
- online/offline
- recent devices
- recent telemetry
- quick actions
- realtime status

Do not create new backend endpoints unless truly necessary.

Checkpoint:

Dashboard provides a useful system overview using existing APIs.

---

## Phase 9 — Polish

Implement:

- responsive layout
- consistent empty/loading/error states
- toast notifications
- confirmation dialogs
- accessibility basics
- performance cleanup
- route protection
- permission-based UI
- README

---

# 24. MVP Definition of Done

The frontend MVP is complete when:

- [ ] User can register
- [ ] User can login/logout
- [ ] Session survives page reload
- [ ] Permissions affect UI
- [ ] User can CRUD devices
- [ ] User can CRUD fully custom datastreams
- [ ] User can view historical telemetry
- [ ] User can see charts
- [ ] User can send commands
- [ ] User can see command status
- [ ] User can see realtime telemetry
- [ ] User can see device online/offline status
- [ ] Dashboard works
- [ ] Responsive layout works
- [ ] API errors are handled cleanly
- [ ] No page directly accesses database/MQTT
- [ ] No hard-coded sensor catalog is required

---

# 25. Do Not Implement Yet

Keep these for a later phase:

```text
Automation Builder
Advanced Analytics
Anomaly Detection
Custom Dashboard Builder
Drag-and-Drop Widgets
Notifications
Multi-tenancy
Organization Management
OTA
Billing
Mobile App
Social Login
Complex Reporting
```

Only add them after the MVP is stable and the corresponding backend APIs exist.

---

# 26. Implementation Rule

Do not implement every page at once.

For every phase:

```text
IMPLEMENT
 ↓
CONNECT API
 ↓
RUN
 ↓
TEST WITH REAL BACKEND
 ↓
DEBUG
 ↓
COMMIT
 ↓
NEXT PHASE
```

Final MVP flow:

```text
Login
  ↓
Dashboard
  ↓
Devices
  ↓
Device Detail
  ├── Datastreams
  ├── Telemetry
  └── Commands
  ↓
Monitoring
  ↓
WebSocket realtime
```

# 27. Frontend Security

Security must be treated as a core requirement of the frontend.

## 1. Authentication Security

- Use the backend JWT authentication flow.
- Keep access tokens short-lived.
- Refresh tokens must never be placed in URLs.
- Do not expose JWT secrets in frontend code.
- Do not store sensitive credentials in source code.
- Prefer `HttpOnly`, `Secure`, `SameSite` cookies for refresh/session tokens when supported by the backend.
- Clear authentication state completely on logout.
- Automatically handle expired access tokens through the refresh endpoint.
- Prevent infinite token-refresh loops.

## 2. API Security

Create one centralized `fetch` API client.

It must handle:

- Base API URL
- Authorization headers
- JSON headers
- `401 Unauthorized`
- Token refresh
- API error normalization
- Request timeout where appropriate

Rules:

- Do NOT use Axios.
- Do NOT create separate fetch implementations inside pages.
- Do NOT expose tokens through query parameters.
- Do NOT send authentication headers to unrelated external domains.
- Do not retry unsafe requests automatically unless explicitly designed.

Frontend authorization is NOT the final security layer. The backend remains authoritative.

## 3. XSS Protection

Never trust user/device-generated data.

Treat these as untrusted:

- Device name
- Device ID
- Datastream name
- Datastream key
- Custom unit
- Telemetry values
- Command values
- Backend error messages

Rules:

- Use React's default escaping.
- Avoid `dangerouslySetInnerHTML`.
- Never render raw HTML received from the backend.
- Sanitize content if HTML rendering is ever required.

## 4. Permission-Based UI

Use backend permissions to control frontend visibility.

Examples:

```text
DEVICE_CREATE
DEVICE_UPDATE
DEVICE_DELETE
DEVICE_CONTROL

DATASTREAM_MANAGE

TELEMETRY_READ

COMMAND_CREATE
COMMAND_READ

USER_MANAGE