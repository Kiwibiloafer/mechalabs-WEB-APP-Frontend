import { DocHeading1, DocHeading2, DocParagraph, CodeBlock, InlineCode, PrevNextNav, DocTable, Badge } from "../_components/DocComponents";
export function FrontendArchitectureDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>Frontend SDK</Badge></div>
    <DocHeading1>Frontend App Architecture</DocHeading1>
    <DocParagraph>MechaLabs Frontend is built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, and React 19 — structured as an Industrial IoT Client & Command Center.</DocParagraph>
    <DocHeading2 id="structure">Directory Structure</DocHeading2>
    <CodeBlock filename="src/">{`
src/
├── api/               # Type-safe HTTP REST client + API modules
│   ├── client.ts      # Central fetch client with token refresh & retry
│   ├── auth.api.ts
│   ├── devices.api.ts
│   ├── datastreams.api.ts
│   ├── telemetry.api.ts
│   ├── commands.api.ts
│   └── admin.api.ts
├── components/        # Modular UI components
│   ├── ui/            # Neo-Brutalism design primitives
│   ├── layout/        # Sidebar, AppShell
│   ├── devices/       # Device forms, credential banners
│   ├── datastreams/   # Stream editor
│   └── admin/         # Admin panel components
├── features/
│   ├── auth/          # AuthProvider, useAuth, ProtectedRoute
│   └── ws/            # WSProvider real-time connection
├── providers/         # AppProviders root tree
├── types/             # Shared TypeScript interfaces
└── utils/             # cn(), token storage, ws singleton`}</CodeBlock>

    <DocHeading2 id="state">State Management</DocHeading2>
    <DocTable
      headers={["Layer", "Tool", "Purpose"]}
      rows={[
        ["Server State", "TanStack Query v5", "Caching, refetch, stale-time, invalidation"],
        ["Auth State", "React Context (AuthProvider)", "User, tokens, permissions, session restoration"],
        ["Real-time", "React Context (WSProvider)", "Live telemetry and status distribution"],
        ["Form State", "React Hook Form + Zod", "Client-side validation with schema types"],
      ]}
    />
    <PrevNextNav prev={{ label: "Client Integration", slug: "websocket-client" }} next={{ label: "Auth & RBAC", slug: "frontend-auth" }} />
  </>);
}
