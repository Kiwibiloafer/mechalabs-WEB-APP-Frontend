import { DocHeading1, DocHeading2, DocParagraph, CodeBlock, InlineCode, PrevNextNav, Badge } from "../_components/DocComponents";
export function FrontendApiClientDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>Frontend SDK</Badge></div>
    <DocHeading1>API Client</DocHeading1>
    <DocParagraph>All HTTP requests pass through a centralized client with automatic token injection and 401 refresh handling.</DocParagraph>
    <CodeBlock language="typescript" filename="src/api/client.ts">{`
import { getAccessToken } from "@/utils/token";

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAccessToken();
  const res = await fetch(\`\${process.env.NEXT_PUBLIC_API_URL}\${endpoint}\`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: \`Bearer \${token}\` } : {}),
      ...options.headers,
    },
  });
  if (res.status === 401) {
    // Triggers refresh queue mechanism
    return handleUnauthorized(endpoint, options);
  }
  if (!res.ok) throw await res.json();
  return res.json();
}`}</CodeBlock>
    <DocHeading2 id="usage">Usage Example</DocHeading2>
    <CodeBlock language="typescript">{`
import { devicesApi } from "@/api/devices.api";

// In a TanStack Query hook
const { data, isLoading } = useQuery({
  queryKey: ["devices"],
  queryFn: () => devicesApi.list(),
});`}</CodeBlock>
    <PrevNextNav prev={{ label: "Design System", slug: "frontend-components" }} next={{ label: "Security Model", slug: "security" }} />
  </>);
}
