# MechaLabs Frontend — Architecture & System Design

This document details the architectural principles, state management strategies, security mechanisms, and data flows powering the **MechaLabs Cloud Frontend**.

---

## 1. High-Level Architecture Overview

MechaLabs Frontend is built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **React 19**, structured as an Industrial IoT Client & Command Center (CMS).

```mermaid
graph TD
    Browser[Browser / Client] --> AppShell[AppShell & Layout]
    AppShell --> Providers[AppProviders: QueryClient + Auth + WS + Toast]
    
    subgraph "State & Data Layer"
        Providers --> AuthProvider[AuthProvider: User Session & RBAC]
        Providers --> WSProvider[WSProvider: Real-time Telemetry & Status]
        Providers --> QueryClient[TanStack Query: Server Cache & Stale Times]
    end
    
    subgraph "Network Layer"
        AuthProvider --> ApiClient[Centralized API Client: fetch wrapper]
        QueryClient --> ApiClient
        WSProvider --> WSManager[WS Singleton Manager: Auto-reconnect & Queues]
    end
    
    ApiClient -->|REST HTTP / JWT| BackendAPI[MechaLabs Backend API]
    WSManager -->|Native WebSocket| BackendWS[MechaLabs WS Server]
```

---

## 2. Directory Structure & Organization

The codebase enforces a modular, feature-oriented structure:

```
src/
├── api/                     # Type-safe HTTP REST client and API modules
│   ├── client.ts            # Central fetch client with token refresh & retry
│   ├── auth.api.ts          # Login, register, session refresh, getMe
│   ├── devices.api.ts       # Device CRUD & credential generation
│   ├── datastreams.api.ts   # Datastream schema definitions
│   ├── telemetry.api.ts     # InfluxDB historical series query
│   ├── commands.api.ts      # Hardware actuator commands & dispatch history
│   └── admin.api.ts         # User CRUD, role updates, platform-wide stats & devices
│
├── components/              # Modular UI components
│   ├── ui/                  # Industrial Neo-Brutalism primitives
│   │   ├── Button.tsx       # Standard, danger, ghost, accent buttons
│   │   ├── Input.tsx        # High-contrast inputs with labels & error states
│   │   ├── Card.tsx         # Bordered cards with Header, Body, Footer slots
│   │   ├── Badge.tsx        # Status pills & tags
│   │   ├── States.tsx       # LoadingState, EmptyState, ErrorState
│   │   ├── ConfirmDialog.tsx# Modal confirmation for destructive operations
│   │   └── Toast.tsx        # Toast notification system
│   ├── layout/              # Structural chrome
│   │   ├── Sidebar.tsx      # Dark collapsible navigation sidebar
│   │   └── AppShell.tsx     # Application shell with responsive layout
│   ├── devices/             # Device management widgets
│   │   ├── DeviceForm.tsx   # Register / edit device modal form
│   │   ├── CredentialsBanner.tsx # One-time secret display banner
│   │   └── RegenerateSecretPanel.tsx # Password-authenticated secret rotator
│   ├── datastreams/         # Stream widgets
│   │   └── DatastreamForm.tsx # Datastream schema editor
│   └── admin/               # Admin-only components
│       ├── AdminDevicesTable.tsx # Global device registry with search & filters
│       ├── CreateUserModal.tsx   # Admin user creation dialog
│       ├── DeleteUserModal.tsx   # Cascading delete confirmation dialog
│       ├── UserDevicesModal.tsx  # Modal drawer inspecting user-specific devices
│       └── NotAdminAccess.tsx    # 403 Access Denied screen
│
├── features/                # Domain-specific business logic & contexts
│   ├── auth/                # Session lifecycle & authorization
│   │   ├── AuthProvider.tsx # Global authentication context
│   │   ├── useAuth.ts       # Hook for current user, tokens, and permissions
│   │   ├── ProtectedRoute.tsx # Route guard for logged-in users
│   │   └── PermissionGate.tsx # Fine-grained permission-based element renderer
│   └── ws/                  # Real-time WebSocket connection
│       └── WSProvider.tsx   # WS context with live feed subscriptions
│
├── providers/
│   └── AppProviders.tsx     # Combined root provider tree
│
├── types/                   # Shared TypeScript definitions
│   ├── api.types.ts         # Standard API envelopes & error shapes
│   ├── auth.types.ts        # User, token, and permission schemas
│   ├── device.types.ts      # Device, Datastream, Command interfaces
│   ├── telemetry.types.ts   # Time-series data points
│   └── admin.types.ts       # Admin user, device, role, and stats models
│
└── utils/                   # Framework utilities
    ├── cn.ts                # Tailwind classnames merger
    ├── token.ts             # Token storage abstraction
    └── ws.ts                # WebSocket singleton manager
```

---

## 3. Authentication & Security Architecture

MechaLabs implements a dual-token system engineered to mitigate XSS (Cross-Site Scripting) and session hijacking vulnerabilities.

### 3.1 Token Strategy

| Token | Storage | Lifespan | Scope |
|---|---|---|---|
| **Access Token** | In-Memory (`src/utils/token.ts`) | Short-lived (15 min) | Authenticates REST requests & WebSocket handshake |
| **Refresh Token** | `localStorage` | Long-lived (7 days) | Used solely to obtain fresh access tokens |

- **Why In-Memory for Access Tokens?** Malicious third-party scripts or XSS vulnerabilities cannot read variables enclosed within closure memory.
- **Session Restoration**: When the user refreshes the browser, `AuthProvider` uses the stored `refreshToken` to call `/auth/refresh` or `/auth/me` to transparently repopulate memory without logging the user out.

### 3.2 401 Interceptor & Queue Mechanism

In [`src/api/client.ts`](file:///d:/IT/project/mechalabs/MECHALABS%20CLOUD/mechalabs-Frontend/mechalabs-frontend/src/api/client.ts), whenever any API request receives an HTTP `401 Unauthorized`:

```
API Request → 401 Unauthorized
     │
     ├─► Is already refreshing?
     │     ├─► YES: Queue request promise until refresh resolves
     │     └─► NO: Set isRefreshing = true
     │               │
     │               ▼
     │         POST /auth/refresh
     │               │
     │               ├─► Success: Update in-memory token, replay queue, retry original request
     │               └─► Failure: Clear tokens, dispatch 'auth:unauthorized', redirect to /login
```

---

## 4. Role-Based Access Control (RBAC) & Permission Engine

The platform enforces two levels of authorization on the client:

### 4.1 Role Guarding
- **Roles**: `ADMIN`, `OPERATOR`, `VIEWER` (extensible via backend `Role` table).
- **Sidebar Integration**: The **Admin** navigation tab in `Sidebar.tsx` is strictly hidden unless `user?.role === "ADMIN"`.
- **URL Protection**: If a non-admin directly enters the `/admin` URL, `AdminPage` renders [`NotAdminAccess.tsx`](file:///d:/IT/project/mechalabs/MECHALABS%20CLOUD/mechalabs-Frontend/mechalabs-frontend/src/components/admin/NotAdminAccess.tsx) with a `403 // Access Denied` industrial screen instead of crashing or leaking data.

### 4.2 Fine-Grained Permissions (`PermissionGate`)
User permissions are loaded into the user object (`permissions: Permission[]`):

```tsx
<PermissionGate permission="DEVICE_CREATE">
  <button onClick={openCreateModal}>+ Add Device</button>
</PermissionGate>
```

If the authenticated user does not have `DEVICE_CREATE`, the component returns `null` or an optional fallback.

---

## 5. Server State & Caching Strategy (TanStack Query v5)

Server state is managed via **TanStack React Query v5**, decoupling UI rendering from network lifecycle.

### Query Key Conventions
- `["devices"]`: User device list
- `["devices", id]`: Single device details
- `["datastreams", deviceId]`: Datastreams associated with a device
- `["telemetry", deviceId, datastreamKey, range]`: Time-series data points
- `["commands", deviceId]`: Command history
- `["admin", "stats"]`: Global platform metrics
- `["admin", "users"]`: User directory
- `["admin", "devices"]`: Global device registry
- `["admin", "user-devices", userId]`: Devices owned by a specific user

### Cache Invalidation Patterns
Mutations trigger targeted cache invalidations to guarantee fresh data without full-page reloads:
```ts
queryClient.invalidateQueries({ queryKey: ["devices"] });
queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
```

---

## 6. Real-Time WebSocket Architecture

Live device telemetry and connection statuses are delivered via a native WebSocket connection managed by a resilient singleton (`wsManager` in `src/utils/ws.ts`).

### Key Resiliency Features
1. **Auto-Reconnect with Exponential Backoff**: Automatically reconnects with delays (`1s`, `2s`, `4s`, `8s`, up to `30s`).
2. **Subscription Recovery**: Resubscribes to active device channels automatically upon reconnecting.
3. **Heartbeat Monitoring**: Ping/Pong frames verify link health and terminate zombie sockets.
4. **Context Distribution**: `WSProvider` distributes live events throughout the React component tree via `useWS()`.
