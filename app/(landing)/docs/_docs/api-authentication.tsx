import {
  DocHeading1, DocHeading2, DocHeading3, DocParagraph, DocList, DocListItem,
  CodeBlock, Callout, InlineCode, PrevNextNav, ApiEndpoint, Badge,
} from "../_components/DocComponents";

export function ApiAuthenticationDoc() {
  return (
    <>
      <div className="flex items-center gap-3 mb-8">
        <Badge>REST API Reference</Badge>
        <Badge variant="post">REST</Badge>
      </div>
      <DocHeading1>Authentication</DocHeading1>
      <DocParagraph>
        MechaLabs uses JWT bearer tokens for authentication. Access tokens are short-lived (15 min);
        refresh tokens are long-lived (7 days) and used to obtain new access tokens silently.
      </DocParagraph>

      <DocHeading2 id="header">Authorization Header</DocHeading2>
      <CodeBlock language="http">{`Authorization: Bearer <accessToken>`}</CodeBlock>

      <DocHeading2 id="register">Register</DocHeading2>
      <ApiEndpoint method="POST" path="/api/v1/auth/register" description="Create a new user account. Returns tokens immediately." auth={false} />
      <CodeBlock language="json" filename="Request">{`
{
  "email": "engineer@company.com",
  "password": "SecurePass123!",
  "firstName": "Ada",
  "lastName": "Lovelace",
  "agreedToTerms": true
}`}</CodeBlock>
      <CodeBlock language="json" filename="Response 201">{`
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "email": "...", "role": "USER" },
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  }
}`}</CodeBlock>

      <DocHeading2 id="login">Login</DocHeading2>
      <ApiEndpoint method="POST" path="/api/v1/auth/login" description="Authenticate with email and password." auth={false} />
      <CodeBlock language="json" filename="Request">{`
{
  "email": "engineer@company.com",
  "password": "SecurePass123!"
}`}</CodeBlock>
      <CodeBlock language="json" filename="Response 200">{`
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "email": "...", "role": "USER" },
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci..."
  }
}`}</CodeBlock>

      <DocHeading2 id="me">Get Current User</DocHeading2>
      <ApiEndpoint method="GET" path="/api/v1/auth/me" description="Returns the authenticated user profile including all permissions." />
      <CodeBlock language="json" filename="Response 200">{`
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "engineer@company.com",
    "firstName": "Ada",
    "lastName": "Lovelace",
    "role": "USER",
    "permissions": ["DEVICE_READ", "DEVICE_CREATE", "DEVICE_UPDATE", "COMMAND_CREATE"],
    "createdAt": "2026-10-01T00:00:00Z"
  }
}`}</CodeBlock>

      <DocHeading2 id="refresh">Refresh Token</DocHeading2>
      <ApiEndpoint method="POST" path="/api/v1/auth/refresh" description="Exchange a refresh token for a new access token." auth={false} />
      <CodeBlock language="json" filename="Request">{`{ "refreshToken": "eyJhbGci..." }`}</CodeBlock>
      <CodeBlock language="json" filename="Response 200">{`
{
  "success": true,
  "data": { "accessToken": "eyJhbGci...", "refreshToken": "eyJhbGci..." }
}`}</CodeBlock>

      <DocHeading2 id="logout">Logout</DocHeading2>
      <ApiEndpoint method="POST" path="/api/v1/auth/logout" description="Invalidates the session on the backend." />

      <Callout type="info">
        The frontend API client automatically handles 401 responses by queuing requests and calling
        the refresh endpoint silently. See <a href="/docs/frontend-api-client" className="text-[#f5c400] underline hover:text-white">Frontend API Client →</a>
      </Callout>

      <PrevNextNav prev={{ label: "PlatformIO Config", slug: "platformio" }} next={{ label: "Devices", slug: "api-devices" }} />
    </>
  );
}
