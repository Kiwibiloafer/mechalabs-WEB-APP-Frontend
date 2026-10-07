import { DocHeading1, DocHeading2, DocParagraph, DocList, DocListItem, InlineCode, PrevNextNav, Badge, Callout } from "../_components/DocComponents";
export function SecurityDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>Platform</Badge></div>
    <DocHeading1>Security Model</DocHeading1>
    <DocParagraph>MechaLabs is built with defence-in-depth security principles across authentication, device credentials, and data access.</DocParagraph>
    <DocHeading2 id="tokens">Token Security</DocHeading2>
    <DocList>
      <DocListItem><strong className="text-white">Access tokens</strong> stored in-memory (not localStorage) — invisible to XSS scripts</DocListItem>
      <DocListItem><strong className="text-white">Refresh tokens</strong> in localStorage with 7-day expiry</DocListItem>
      <DocListItem>401 interceptor queues requests and refreshes silently before retrying</DocListItem>
    </DocList>
    <DocHeading2 id="passwords">Password & Secret Hashing</DocHeading2>
    <DocList>
      <DocListItem>Passwords hashed with <InlineCode>bcrypt</InlineCode> at 12 salt rounds</DocListItem>
      <DocListItem>Device secrets hashed before storage; plaintext shown once only</DocListItem>
      <DocListItem>Use <InlineCode>POST /devices/:id/regenerate-secret</InlineCode> to rotate — requires account password verification</DocListItem>
    </DocList>
    <DocHeading2 id="rbac">Role-Based Access Control</DocHeading2>
    <DocList>
      <DocListItem><InlineCode>requireRole('ADMIN')</InlineCode> guard on all <InlineCode>/admin/*</InlineCode> routes</DocListItem>
      <DocListItem>Device ownership enforced — users can only access their own devices</DocListItem>
      <DocListItem>Fine-grained permissions: DEVICE_READ, COMMAND_CREATE, USER_MANAGE, etc.</DocListItem>
    </DocList>
    <DocHeading2 id="mqtt-security">MQTT Security</DocHeading2>
    <DocList>
      <DocListItem>Mosquitto ACL: devices can only publish/subscribe to their own topic namespace</DocListItem>
      <DocListItem>Credentials auto-synced to Mosquitto password file via <InlineCode>SIGHUP</InlineCode> — zero-downtime rotation</DocListItem>
    </DocList>
    <Callout type="tip">For production deployments, enable TLS on MQTT (port 8883) and serve the REST API over HTTPS.</Callout>
    <PrevNextNav prev={{ label: "API Client", slug: "frontend-api-client" }} next={{ label: "Rate Limiting", slug: "rate-limiting" }} />
  </>);
}
