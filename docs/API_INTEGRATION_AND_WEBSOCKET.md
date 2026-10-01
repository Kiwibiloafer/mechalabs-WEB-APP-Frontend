# MechaLabs Frontend — API Integration & WebSocket Reference

This document provides a technical guide to the network communication layer, REST API client, and real-time WebSocket protocol used by the **MechaLabs Frontend**.

---

## 1. REST API Client Architecture (`src/api/client.ts`)

All network requests pass through a centralized HTTP client built on native `fetch`:

```
┌─────────────────────────────────────────────────────────────────┐
│                    API Request Flow                             │
│                                                                 │
│  apiClient.get/post/patch/delete(url, options)                 │
│         │                                                       │
│         ▼                                                       │
│  Inject Authorization: Bearer <accessToken> (from memory)       │
│         │                                                       │
│         ▼                                                       │
│  Fetch from `${NEXT_PUBLIC_API_URL}${endpoint}`                 │
│         │                                                       │
│         ├─► Status 2xx: Return ApiResponse<T>                   │
│         │                                                       │
│         ├─► Status 401: Intercept & Auto-Refresh                │
│         │      │                                                │
│         │      ├─► Call POST /auth/refresh                      │
│         │      ├─► Save new accessToken to memory               │
│         │      └─► Re-execute original request                  │
│         │                                                       │
│         └─► Status 4xx/5xx: Parse ApiError shape & reject       │
└─────────────────────────────────────────────────────────────────┘
```

### Standard Response Envelope (`ApiResponse<T>`)
Every successful backend response adheres to:
```typescript
interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}
```

---

## 2. API Endpoint Directory

### 2.1 Authentication (`src/api/auth.api.ts`)

| Method | Endpoint | Description | Request Body | Response Data |
|---|---|---|---|---|
| `POST` | `/auth/login` | Log in user | `{ email, password }` | `{ user, accessToken, refreshToken }` |
| `POST` | `/auth/register` | Register new account | `{ firstName, lastName, email, password }` | `{ user, accessToken, refreshToken }` |
| `POST` | `/auth/refresh` | Refresh expired access token | `{ refreshToken }` | `{ accessToken, refreshToken }` |
| `GET` | `/auth/me` | Fetch authenticated user profile | — | `User` (includes role & permissions) |
| `POST` | `/auth/logout` | Terminate session | — | `{ message: string }` |

---

### 2.2 Device Management (`src/api/devices.api.ts`)

| Method | Endpoint | Description | Request Body | Response Data |
|---|---|---|---|---|
| `GET` | `/devices` | List user devices | Query: `?skip=&take=` | `{ devices: Device[], total: number }` |
| `POST` | `/devices` | Register new device | `{ name, description?, deviceId?, firmwareVersion? }` | `{ device: Device, credentials: { deviceId, deviceSecret } }` |
| `GET` | `/devices/:id` | Get single device detail | — | `Device` |
| `PATCH` | `/devices/:id` | Update device metadata | `{ name?, description?, firmwareVersion? }` | `Device` |
| `DELETE` | `/devices/:id` | Delete device | — | `{ message: string }` |
| `POST` | `/devices/:id/regenerate-secret` | Rotate MQTT secret | `{ accountPassword: string }` | `{ deviceId: string, deviceSecret: string }` |

---

### 2.3 Datastream Schema (`src/api/datastreams.api.ts`)

| Method | Endpoint | Description | Request Body | Response Data |
|---|---|---|---|---|
| `GET` | `/devices/:id/datastreams` | List device datastreams | — | `Datastream[]` |
| `POST` | `/devices/:id/datastreams` | Define new datastream | `{ key, name, dataType, unit?, category, direction, minValue?, maxValue? }` | `Datastream` |
| `PATCH` | `/devices/:id/datastreams/:key` | Update datastream | `{ name?, unit?, minValue?, maxValue?, isActive? }` | `Datastream` |
| `DELETE` | `/devices/:id/datastreams/:key` | Delete datastream | — | `{ message: string }` |

---

### 2.4 Telemetry Time-Series (`src/api/telemetry.api.ts`)

| Method | Endpoint | Description | Query Parameters | Response Data |
|---|---|---|---|---|
| `GET` | `/devices/:id/telemetry` | Query historical metrics | `datastream`, `from`, `to`, `limit` | `{ deviceId: string, count: number, points: TelemetryPoint[] }` |

---

### 2.5 Hardware Commands (`src/api/commands.api.ts`)

| Method | Endpoint | Description | Request Body / Query | Response Data |
|---|---|---|---|---|
| `GET` | `/devices/:id/commands` | Command dispatch history | Query: `?limit=20` | `Command[]` |
| `POST` | `/devices/:id/commands` | Dispatch actuator command | `{ datastreamKey: string, value: string }` | `Command` |

---

### 2.6 Admin Platform API (`src/api/admin.api.ts`)

| Method | Endpoint | Description | Payload / Query | Response Data |
|---|---|---|---|---|
| `GET` | `/admin/stats` | Platform metrics | — | `AdminStats` |
| `GET` | `/admin/roles` | Role list with user counts & permissions | — | `AdminRole[]` |
| `GET` | `/admin/users` | List all platform users | Query: `?skip=&take=` | `AdminUsersResponse` |
| `POST` | `/admin/users` | Admin user creation | `{ email, password, firstName?, lastName?, roleId }` | `AdminUser` |
| `DELETE` | `/admin/users/:id` | Cascading user deletion | — | `{ message: string }` |
| `GET` | `/admin/users/:id/devices`| Get devices of specific user | — | `{ devices: AdminDevice[], total: number }` |
| `GET` | `/admin/devices` | Global device list (all users) | Query: `?skip=&take=` | `AdminDevicesResponse` |
| `PATCH` | `/admin/users/:id/role` | Update user role | `{ roleId: string }` | `AdminUser` |
| `PATCH` | `/admin/users/:id/toggle`| Toggle user active state | — | Pick<AdminUser, 'id' \| 'isActive'> |

---

## 3. Real-Time WebSocket Protocol (`src/utils/ws.ts`)

### 3.1 Connection Handshake

The client initiates a connection to the WebSocket server passing the in-memory access token:
```
ws://localhost:3001/ws?token=<accessToken>
```

### 3.2 Client → Server Frames

#### Subscribe to Device Channel
> ⚠ **Important:** `deviceId` here must be the **human-readable MQTT Device ID** (e.g. `DEV-4A9AE932`), not the PostgreSQL UUID (`device.id`). The backend broadcasts events using this human-readable ID.
```json
{
  "type": "subscribe",
  "deviceId": "DEV-A8F1"
}
```

#### Unsubscribe from Device Channel
```json
{
  "type": "unsubscribe"
}
```

#### Ping (Heartbeat Keepalive)
```json
{
  "type": "ping"
}
```

---

### 3.3 Server → Client Frames

#### Telemetry Update (`telemetry.updated`)
Sent whenever an edge device publishes to `v1/devices/{id}/telemetry`.
> ⚠ **Important:** The `data` field contains a nested object with all sensor keys, not a flat `{key, value}` pair.
```json
{
  "type": "telemetry.updated",
  "deviceId": "DEV-A8F1",
  "data": {
    "timestamp": "2026-09-30T15:00:00Z",
    "data": {
      "temperature": 28.5,
      "humidity": 62,
      "relay_state": false
    }
  }
}
```

#### Device Status Changed (`device.status`)
Sent when device MQTT presence changes or LWT (Last Will & Testament) fires:
```json
{
  "type": "device.status",
  "deviceId": "DEV-A8F1",
  "data": {
    "status": "ONLINE",
    "lastSeenAt": "2026-09-22T19:00:05Z"
  }
}
```

#### Command Status Updated (`command.updated`)
Sent when a hardware command transitions state (e.g. acknowledged by device):
```json
{
  "type": "command.updated",
  "deviceId": "DEV-A8F1",
  "data": {
    "commandId": "cmd_982341",
    "status": "SUCCESS"
  }
}
```

---

## 4. Error Handling Strategy

1. **HTTP Status Code Mapping**:
   - `400 Bad Request`: Validated inline via React Hook Form / Toast.
   - `401 Unauthorized`: Triggers automatic token refresh pipeline before failing.
   - `403 Forbidden`: Displays `NotAdminAccess` or permission warning.
   - `404 Not Found`: Shows `EmptyState` or custom 404 screen.
   - `409 Conflict`: Displays Toast indicating duplicate key or email.
   - `500 Internal Server Error`: Displays `ErrorState` with retry button.

2. **WebSocket Fallback**:
   - If WebSocket connection drops, UI gracefully falls back to polling or historical InfluxDB data queries without crashing.

---

## 5. WebSocket Provider Behavior (`src/features/ws/WSProvider.tsx`)

The `WSProvider` singleton manages the single WebSocket connection for the entire app:

- **Connect on Auth**: WSProvider watches `isAuthenticated` from `AuthProvider`. The WebSocket connects only **after** the auth session is fully restored (avoiding a race condition where `getAccessToken()` returns null on page load).
- **Auto-disconnect on Logout**: When `isAuthenticated` becomes false, the WebSocket is cleanly closed.
- **Reconnect**: On unexpected close, automatically retries up to 5 times with exponential backoff (3s × attempt).
- **Device Subscription**: Components call `useDeviceWS(deviceId, handlers)` to subscribe to a device's events. Subscribe/unsubscribe messages use `device.deviceId` (human-readable MQTT ID).
