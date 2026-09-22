# ⬡ MechaLabs Cloud — Frontend Web Application

[![Next.js](https://img.shields.io/badge/Next.js-16_App_Router-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![Design](https://img.shields.io/badge/Design_Theme-Neo--Brutalism-f5c400?style=flat-square)](docs/COMPONENTS_AND_DESIGN_SYSTEM.md)

Industrial IoT Cloud Platform Frontend built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **TanStack Query v5**. Engineered for robust machine management, custom telemetry streams, edge actuator command consoles, live WebSocket feeds, and platform administration.

> **Design Theme**: **Industrial Neo-Brutalism** — 0px sharp corners, bold 2px black borders (`border-2 border-black`), offset drop-shadows (`shadow-[4px_4px_0px_#000]`), and high-visibility Caution Yellow (`#f5c400`) accents.

---

## 📚 Complete Documentation

Comprehensive technical documentation is maintained in the [`docs/`](docs/) directory:

| Document | Description |
|---|---|
| 📐 [**Architecture & System Design**](docs/ARCHITECTURE.md) | High-level system architecture, dual-token security model, RBAC engine, TanStack caching, and WebSocket architecture |
| 🗺️ [**Pages & Routes Catalog**](docs/PAGES_AND_ROUTES.md) | Route matrix, page-by-page breakdown, modal states, query params, and hardware docs |
| 🎨 [**Design System & Components**](docs/COMPONENTS_AND_DESIGN_SYSTEM.md) | Neo-Brutalist design tokens, UI primitives (`Button`, `Input`, `Card`, etc.), and domain widgets |
| ⚡ [**API & WebSocket Protocol**](docs/API_INTEGRATION_AND_WEBSOCKET.md) | REST API endpoints directory, token refresh interceptor, WebSocket message specification, and error handling |

---

## 🚀 Key Features

### 🏢 Device Fleet Command Center
- **Device CRUD**: Create, inspect, update, and delete edge machines.
- **One-Time Secret Banner**: Plaintext `deviceSecret` generation with one-click clipboard copy.
- **Secure Secret Rotation**: Rotate device MQTT passwords with user account password re-verification.
- **Custom Datastreams**: Configure flexible data points (`DOUBLE`, `INTEGER`, `BOOLEAN`, `STRING`) across `SENSOR`, `ACTUATOR`, and `CUSTOM` categories.
- **Interactive Telemetry Visualizer**: Time-series charts powered by Recharts with time-range filtering (`1h`, `6h`, `24h`, `7d`, `30d`).
- **Actuator Command Console**: Dispatch downstream commands to edge hardware with real-time status polling.

### ⚡ Real-Time Monitoring & WebSockets
- **Live Event Stream**: Live telemetry monitoring via native WebSockets.
- **Channel Subscriptions**: Inspect individual devices or watch platform-wide telemetry.
- **Buffer Control**: Pause/Resume feed to inspect payloads without packet loss.

### 🛡️ Administration & RBAC
- **Admin Navigation Tab**: Dynamically displayed in the sidebar exclusively for users with the `ADMIN` role.
- **403 Access Denied Guard**: Clean industrial screen protecting the `/admin` route against unauthorized access.
- **Global Device Registry**: Search and filter all registered machines across all platform accounts.
- **User CRUD & Inspection**: Create users with custom roles, change roles, deactivate accounts, and safely delete users via transactional cascade.
- **User Device Inspector**: Inspect and manage devices owned by any specific user directly from the user table.

### 📖 Embedded Hardware Integration (`/help`)
- **ESP32 C++ Code**: Ready-to-flash sketches using `PubSubClient` and `WiFiClientSecure`.
- **MQTT Protocol Reference**: Detailed documentation of publish/subscribe topics.

---

## 🛠️ Tech Stack

| Component | Library / Tool | Notes |
|---|---|---|
| **Framework** | Next.js 16 (App Router) | Server Components & Client Components |
| **Language** | TypeScript 5 | Strict mode enabled |
| **Styling** | Tailwind CSS v4 | Custom Neo-Brutalism tokens |
| **Server State** | TanStack React Query v5 | Automatic query caching & mutation invalidation |
| **Forms & Validation**| React Hook Form + Zod | Type-safe form validation schemas |
| **Charts** | Recharts | Responsive SVG charts for telemetry |
| **Real-time** | Native WebSocket | Resilient singleton with auto-reconnection & queues |
| **Notifications** | Custom Toast Context | High-contrast industrial toasts |

---

## ⚡ Quick Start

### 1. Prerequisites
- **Node.js** 20.x or later
- **npm** or **pnpm**
- Running **MechaLabs Backend** (`http://localhost:3001`)

### 2. Installation & Setup

```bash
# Clone the repository
git clone https://github.com/your-org/mechalabs-frontend.git
cd mechalabs-frontend

# Install dependencies
npm install

# Configure environment
cp .env.local.example .env.local
```

### 3. Environment Variables (`.env.local`)

```env
# Backend REST API endpoint
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1

# Backend WebSocket server endpoint
NEXT_PUBLIC_WS_URL=ws://localhost:3001/ws
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📂 Project Structure

```
mechalabs-frontend/
├── app/                       # Next.js App Router
│   ├── (auth)/                # Public guest routes
│   │   ├── login/             # Login page
│   │   └── register/          # Register page
│   ├── (dashboard)/           # Protected authenticated routes
│   │   ├── admin/             # Admin control center (Overview, Users, Devices, Roles)
│   │   ├── dashboard/         # Fleet summary & KPI metrics
│   │   ├── devices/           # Device fleet list & [id] detail center
│   │   ├── help/              # ESP32 integration guides & MQTT topics
│   │   ├── monitoring/        # Live WebSocket monitor
│   │   └── settings/          # Profile & account configuration
│   ├── layout.tsx             # Root HTML layout with providers
│   └── page.tsx               # Landing page
│
├── docs/                      # Technical Documentation
│   ├── ARCHITECTURE.md        # Architecture, auth security, RBAC & state
│   ├── PAGES_AND_ROUTES.md    # Route matrix & interaction guide
│   ├── COMPONENTS_AND_DESIGN_SYSTEM.md # Design system & UI widgets
│   └── API_INTEGRATION_AND_WEBSOCKET.md # REST endpoints & WS protocol
│
├── src/
│   ├── api/                   # Type-safe API client modules
│   ├── components/            # UI primitives & domain components
│   │   ├── admin/             # Admin modals & tables
│   │   ├── datastreams/       # Datastream forms
│   │   ├── devices/           # Device forms & credential banners
│   │   ├── layout/            # Sidebar & AppShell
│   │   └── ui/                # Buttons, Cards, Inputs, Toasts, Badges
│   ├── features/              # Auth & WebSocket providers and hooks
│   ├── providers/             # Root query & context providers
│   ├── types/                 # Shared TypeScript models
│   └── utils/                 # Utility functions, tokens, and WS manager
```

---

## 🧪 Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with Turbopack |
| `npm run build` | Compile production build |
| `npm run start` | Run production server |
| `npm run lint` | Run ESLint static analysis |
| `npx tsc --noEmit` | Run full TypeScript type-checking without emitting files |

---

## 🔐 Security Standards

1. **In-Memory Access Tokens**: Access tokens are held exclusively in JavaScript memory closures (`src/utils/token.ts`) to prevent XSS exfiltration.
2. **Transparent Refresh Flow**: Expired access tokens trigger transparent background refreshes using the HTTP client queue interceptor.
3. **RBAC Guarding**: Protected routes prevent unauthorized access both at the layout level and within individual component gates (`PermissionGate`, `NotAdminAccess`).

---

## 📄 License

Proprietary — Developed for MechaLabs Cloud IoT Platform.
