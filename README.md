# MechaLabs Cloud — Frontend CMS

Industrial IoT Cloud Platform Frontend built with **Next.js 16 App Router**, **TypeScript**, **Tailwind CSS v4**, and **React 19**.

> Design theme: **Neo-Brutalism** — 0px radius, 2px black borders, hard shadows, Caution Yellow (#f5c400) accent.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI Components | Custom Neo-Brutalism design system |
| HTTP Client | Native `fetch` (centralized `src/api/client.ts`) |
| Server State | TanStack React Query v5 |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| WebSocket | Native WebSocket API (singleton manager) |
| Auth | JWT (access in-memory, refresh in localStorage) |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.local.example .env.local
# Edit .env.local with your backend URLs

# 3. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Environment Variables

```env
# Backend REST API
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1

# WebSocket server
NEXT_PUBLIC_WS_URL=ws://localhost:3001/ws
```

---

## Project Structure

```
src/
├── api/                 # API modules (one file per resource)
│   ├── client.ts        # Centralized fetch client (auth, retry, refresh)
│   ├── auth.api.ts
│   ├── devices.api.ts
│   ├── datastreams.api.ts
│   ├── telemetry.api.ts
│   └── commands.api.ts
│
├── components/
│   ├── ui/              # Design system primitives
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── States.tsx   # LoadingState, EmptyState, ErrorState
│   │   ├── ConfirmDialog.tsx
│   │   └── Toast.tsx    # Toast notification system
│   ├── layout/
│   │   ├── Sidebar.tsx  # Collapsible dark sidebar
│   │   └── AppShell.tsx # Responsive layout wrapper
│   ├── devices/
│   │   ├── DeviceForm.tsx
│   │   ├── CredentialsBanner.tsx   # One-time secret display
│   │   └── RegenerateSecretPanel.tsx
│   └── datastreams/
│       └── DatastreamForm.tsx
│
├── features/
│   ├── auth/
│   │   ├── AuthProvider.tsx  # Session state, login/logout
│   │   ├── useAuth.ts
│   │   ├── ProtectedRoute.tsx
│   │   └── PermissionGate.tsx
│   └── ws/
│       └── WSProvider.tsx   # WebSocket context + hooks
│
├── providers/
│   └── AppProviders.tsx     # QueryClient + Toast + Auth + WS
│
├── types/
│   ├── api.types.ts
│   ├── auth.types.ts
│   ├── common.types.ts
│   ├── device.types.ts
│   └── telemetry.types.ts
│
└── utils/
    ├── cn.ts              # clsx helper
    ├── token.ts           # Token management (access: in-memory, refresh: localStorage)
    └── ws.ts              # WebSocket singleton manager
```

---

## Features by Phase

| Phase | Status | Feature |
|---|---|---|
| 1 | ✅ | Foundation: API client, design system, UI primitives |
| 2 | ✅ | Authentication: login, register, session restore |
| 3 | ✅ | Device Management: CRUD, credentials banner |
| 4 | ✅ | Datastream Management: CRUD by device |
| 5 | ✅ | Telemetry: Recharts charts, time range, table view |
| 6 | ✅ | Commands: dynamic form by DataType, history + 5s poll |
| 7 | ✅ | WebSocket Monitoring: live feed, device subscribe/unwatch |
| 8 | ✅ | Dashboard: real stats, recent devices, system status |
| 9 | ✅ | Polish: Toast notifications, responsive layout, permissions |

---

## Authentication Flow

```
Page Load
  ↓
AuthProvider.mount()
  → hasTokens()? (check localStorage for refreshToken)
  → Yes: GET /auth/me → restore session
  → No: isAuthenticated = false

Login/Register
  → accessToken stored in-memory (XSS-safe)
  → refreshToken stored in localStorage (survives reload)

API 401 response
  → auto-refresh: POST /auth/refresh
  → retry original request
  → if refresh fails: dispatch auth:unauthorized → logout
```

---

## WebSocket Protocol

```
Connect:   ws://localhost:3001/ws?token=<accessToken>

Client → Server:
  { type: "subscribe",   deviceId: "..." }
  { type: "unsubscribe" }

Server → Client:
  { type: "telemetry.updated", deviceId: "...", data: { key, value } }
  { type: "device.status",     deviceId: "...", data: { status } }
  { type: "command.updated",   deviceId: "...", data: { commandId, status } }
```

---

## Route Structure

```
/                        Landing page (auto-redirect if authenticated)
/login                   Login form
/register                Registration form
/dashboard               System overview
/devices                 Device fleet management
/devices?new=1           Auto-opens "Add Device" modal
/devices/:id             Device detail (overview)
/devices/:id/datastreams Datastream CRUD
/devices/:id/telemetry   Historical charts + table
/devices/:id/commands    Send commands + history
/monitoring              Live WebSocket monitoring
/settings                Account info + logout
/help                    Documentation (placeholder)
```

---

## Backend Requirements

The following backend endpoint is **not yet implemented** and is needed for the credential regeneration feature:

```
POST /devices/:id/regenerate-secret
Body: { accountPassword: string }
Response: { deviceId: string, deviceSecret: string }
```

See `src/components/devices/RegenerateSecretPanel.tsx` for the frontend implementation (currently throws a placeholder error).
