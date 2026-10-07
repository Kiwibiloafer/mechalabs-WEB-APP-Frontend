import { DocHeading1, DocHeading2, DocParagraph, CodeBlock, Callout, InlineCode, PrevNextNav, ApiEndpoint, Badge } from "../_components/DocComponents";
export function ApiAdminDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>REST API Reference</Badge><Badge variant="delete">ADMIN</Badge></div>
    <DocHeading1>Admin API</DocHeading1>
    <Callout type="danger">All admin endpoints require a Bearer token with the <InlineCode>ADMIN</InlineCode> role. Non-admin requests are rejected with 403.</Callout>
    <DocHeading2 id="stats">Platform Statistics</DocHeading2>
    <ApiEndpoint method="GET" path="/api/v1/admin/stats" description="Total users, active users, total devices, online devices." />
    <DocHeading2 id="users">User Management</DocHeading2>
    <ApiEndpoint method="GET" path="/api/v1/admin/users" description="List all platform users with device counts." />
    <ApiEndpoint method="POST" path="/api/v1/admin/users" description="Create a user with a specified role." />
    <CodeBlock language="json" filename="Create User Request">{`
{
  "email": "technician@mechalabs.io",
  "password": "Password123!",
  "firstName": "John",
  "lastName": "Doe",
  "roleId": "role-uuid"
}`}</CodeBlock>
    <ApiEndpoint method="GET" path="/api/v1/admin/users/:id/devices" description="Get devices belonging to a specific user." />
    <ApiEndpoint method="PATCH" path="/api/v1/admin/users/:id/role" description="Change a user's role." />
    <ApiEndpoint method="PATCH" path="/api/v1/admin/users/:id/toggle" description="Toggle user active/inactive status." />
    <ApiEndpoint method="DELETE" path="/api/v1/admin/users/:id" description="Permanently delete user and all their devices (cascading transaction)." />
    <DocHeading2 id="global-devices">Global Device Registry</DocHeading2>
    <ApiEndpoint method="GET" path="/api/v1/admin/devices" description="List all devices across all users." />
    <DocHeading2 id="roles">Role Directory</DocHeading2>
    <ApiEndpoint method="GET" path="/api/v1/admin/roles" description="List all roles with permissions and user counts." />
    <PrevNextNav prev={{ label: "Commands", slug: "api-commands" }} next={{ label: "Error Reference", slug: "api-errors" }} />
  </>);
}
