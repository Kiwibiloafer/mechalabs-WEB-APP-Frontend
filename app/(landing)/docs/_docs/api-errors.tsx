import { DocHeading1, DocHeading2, DocParagraph, CodeBlock, InlineCode, PrevNextNav, DocTable, Badge } from "../_components/DocComponents";
export function ApiErrorsDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>REST API Reference</Badge></div>
    <DocHeading1>Error Reference</DocHeading1>
    <DocParagraph>All error responses follow the same envelope shape with a machine-readable <InlineCode>code</InlineCode> field.</DocParagraph>
    <CodeBlock language="json" filename="Error Envelope">{`
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": { "email": "Invalid email format" }
  }
}`}</CodeBlock>
    <DocTable
      headers={["HTTP Status", "Code", "Meaning"]}
      rows={[
        ["400", "VALIDATION_ERROR", "Request body failed schema validation"],
        ["401", "UNAUTHORIZED", "Missing, invalid, or expired access token"],
        ["401", "INVALID_CREDENTIALS", "Wrong email or password on login"],
        ["401", "INVALID_TOKEN", "Refresh token invalid or expired"],
        ["403", "FORBIDDEN", "Authenticated but insufficient permissions"],
        ["403", "ACCOUNT_DEACTIVATED", "User account has been disabled by admin"],
        ["404", "NOT_FOUND", "Requested resource does not exist"],
        ["409", "EMAIL_ALREADY_EXISTS", "Registration with existing email"],
        ["409", "CONFLICT", "Resource already exists (e.g. device key collision)"],
        ["500", "INTERNAL_ERROR", "Unexpected server error"],
      ]}
    />
    <PrevNextNav prev={{ label: "Admin API", slug: "api-admin" }} next={{ label: "WebSocket Overview", slug: "websocket-overview" }} />
  </>);
}
