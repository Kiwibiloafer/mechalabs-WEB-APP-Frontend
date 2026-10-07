import { DocHeading1, DocHeading2, DocParagraph, CodeBlock, InlineCode, PrevNextNav, Badge } from "../_components/DocComponents";
export function RateLimitingDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>Platform</Badge></div>
    <DocHeading1>Rate Limiting</DocHeading1>
    <DocParagraph>All API endpoints are rate-limited per IP to prevent brute-force and abuse.</DocParagraph>
    <DocParagraph><strong className="text-white">Window:</strong> 60 seconds &nbsp;|&nbsp; <strong className="text-white">Max Requests:</strong> 100 per window per IP</DocParagraph>
    <DocHeading2 id="headers">Rate Limit Headers</DocHeading2>
    <CodeBlock language="http">{`
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1759352400`}</CodeBlock>
    <DocHeading2 id="exceeded">Rate Limit Exceeded</DocHeading2>
    <CodeBlock language="json">{`
HTTP/1.1 429 Too Many Requests
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please wait before retrying."
  }
}`}</CodeBlock>
    <PrevNextNav prev={{ label: "Security Model", slug: "security" }} next={{ label: "Changelog", slug: "changelog" }} />
  </>);
}
