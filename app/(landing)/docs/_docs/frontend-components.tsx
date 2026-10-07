import { DocHeading1, DocHeading2, DocParagraph, CodeBlock, InlineCode, PrevNextNav, DocTable, Badge } from "../_components/DocComponents";
export function FrontendComponentsDoc() {
  return (<>
    <div className="flex items-center gap-3 mb-8"><Badge>Frontend SDK</Badge></div>
    <DocHeading1>Design System</DocHeading1>
    <DocParagraph>MechaLabs uses an <strong className="text-white">Industrial Neo-Brutalism</strong> design system — sharp borders, hard shadows, caution yellow accents, and high-contrast typography.</DocParagraph>
    <DocTable
      headers={["Token", "Hex", "Usage"]}
      rows={[
        ["Caution Yellow", "#f5c400", "Primary accent, active tabs, CTA buttons"],
        ["Pure Black", "#000000", "Borders, primary text, hard shadows"],
        ["Terminal Surface", "#0d0d0d", "Sidebar, dark panels, code blocks"],
        ["Alert Red", "#e63946", "Danger buttons, delete, errors"],
        ["Online Green", "#2dc653", "ONLINE status, success states"],
      ]}
    />
    <DocHeading2 id="button">Button</DocHeading2>
    <CodeBlock language="tsx">{`
import { Button } from "@/components/ui/Button";
<Button variant="primary">Save</Button>
<Button variant="danger">Delete</Button>
<Button variant="secondary">Cancel</Button>`}</CodeBlock>
    <DocHeading2 id="input">Input</DocHeading2>
    <CodeBlock language="tsx">{`
<Input label="Device Name" placeholder="e.g. Factory Node" error={errors.name?.message} {...register("name")} />`}</CodeBlock>
    <DocHeading2 id="badge">Badge</DocHeading2>
    <CodeBlock language="tsx">{`
<Badge variant="success">ONLINE</Badge>
<Badge variant="neutral">OFFLINE</Badge>
<Badge variant="warning">ADMIN</Badge>`}</CodeBlock>
    <DocHeading2 id="states">Loading / Empty / Error States</DocHeading2>
    <CodeBlock language="tsx">{`
<LoadingState message="Loading devices..." />
<EmptyState title="No Devices" message="Register your first machine." />
<ErrorState message="API unreachable." onRetry={refetch} />`}</CodeBlock>
    <PrevNextNav prev={{ label: "Auth & RBAC", slug: "frontend-auth" }} next={{ label: "API Client", slug: "frontend-api-client" }} />
  </>);
}
