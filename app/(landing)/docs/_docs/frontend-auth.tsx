import { DocHeading1, DocHeading2, DocParagraph, CodeBlock, Callout, InlineCode, PrevNextNav, DocTable, Badge } from "../_components/DocComponents";
export function FrontendAuthDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>Frontend SDK</Badge></div>
    <DocHeading1>Auth & RBAC</DocHeading1>
    <DocParagraph>MechaLabs implements a dual-token security model to resist XSS attacks.</DocParagraph>
    <DocTable
      headers={["Token", "Storage", "Lifespan", "Purpose"]}
      rows={[
        ["Access Token", "In-Memory closure", "15 min", "REST requests & WebSocket handshake"],
        ["Refresh Token", "localStorage", "7 days", "Obtain new access tokens silently"],
      ]}
    />
    <DocHeading2 id="use-auth">useAuth Hook</DocHeading2>
    <CodeBlock language="typescript">{`
import { useAuth } from "@/features/auth/useAuth";

function MyComponent() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  if (isLoading) return null;
  return <div>Welcome, {user?.firstName}</div>;
}`}</CodeBlock>
    <DocHeading2 id="protected-route">ProtectedRoute</DocHeading2>
    <CodeBlock language="tsx">{`
<ProtectedRoute>
  <DashboardPage />
</ProtectedRoute>`}</CodeBlock>
    <DocHeading2 id="permission-gate">PermissionGate</DocHeading2>
    <CodeBlock language="tsx">{`
<PermissionGate permission="DEVICE_CREATE">
  <button onClick={openCreateModal}>+ Add Device</button>
</PermissionGate>`}</CodeBlock>
    <Callout type="info">Available permissions: DEVICE_READ, DEVICE_CREATE, DEVICE_UPDATE, DEVICE_DELETE, COMMAND_CREATE, DATASTREAM_MANAGE, USER_MANAGE</Callout>
    <PrevNextNav prev={{ label: "App Architecture", slug: "frontend-architecture" }} next={{ label: "Design System", slug: "frontend-components" }} />
  </>);
}
