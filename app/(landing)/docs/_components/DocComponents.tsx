import type { ReactNode } from "react";
import Link from "next/link";

// ─── Typography primitives used in doc pages ──────────────────────────────────

export function DocHeading1({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight mb-6">
      {children}
    </h1>
  );
}

export function DocHeading2({
  children,
  id,
}: {
  children: ReactNode;
  id?: string;
}) {
  return (
    <h2
      id={id}
      className="text-xl font-bold text-white tracking-tight mt-12 mb-4 pb-3 border-b-2 border-[#1a1a1a] scroll-mt-20 group flex items-center gap-2"
    >
      {id && (
        <a
          href={`#${id}`}
          className="opacity-0 group-hover:opacity-100 text-[#4a4a4a] hover:text-[#f5c400] transition-all duration-100 text-base font-mono"
          aria-label={`Link to ${children}`}
        >
          #
        </a>
      )}
      {children}
    </h2>
  );
}

export function DocHeading3({
  children,
  id,
}: {
  children: ReactNode;
  id?: string;
}) {
  return (
    <h3
      id={id}
      className="text-base font-bold text-white tracking-tight mt-8 mb-3 scroll-mt-20"
    >
      {children}
    </h3>
  );
}

export function DocParagraph({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm text-[#b8b8b8] leading-relaxed mb-4">{children}</p>
  );
}

export function DocList({
  children,
  ordered = false,
}: {
  children: ReactNode;
  ordered?: boolean;
}) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag
      className={`text-sm text-[#b8b8b8] leading-relaxed mb-4 flex flex-col gap-2 ${
        ordered ? "list-decimal list-inside" : ""
      }`}
    >
      {children}
    </Tag>
  );
}

export function DocListItem({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 [&_.ol-item]:list-item">
      <span className="text-[#f5c400] mt-px shrink-0 font-bold text-xs" aria-hidden="true">
        —
      </span>
      <span>{children}</span>
    </li>
  );
}

export function DocOrderedItem({
  num,
  children,
}: {
  num: number;
  children: ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <span className="font-mono text-[#f5c400] font-bold text-sm shrink-0 w-5 text-right">
        {num}.
      </span>
      <span>{children}</span>
    </li>
  );
}

export function CodeBlock({
  language,
  children,
  filename,
}: {
  language?: string;
  children: string;
  filename?: string;
}) {
  return (
    <div className="mb-6 border border-[#2d2d2d] overflow-hidden">
      {/* Code block header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#111] border-b border-[#2d2d2d]">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5" aria-hidden="true">
            <div className="w-2.5 h-2.5 bg-[#e63946]" />
            <div className="w-2.5 h-2.5 bg-[#f5c400]" />
            <div className="w-2.5 h-2.5 bg-[#2dc653]" />
          </div>
          {filename && (
            <span className="text-[10px] font-mono text-[#6b6b6b] ml-2">
              {filename}
            </span>
          )}
        </div>
        {language && (
          <span className="text-[9px] font-bold uppercase tracking-widest text-[#4a4a4a] border border-[#2d2d2d] px-1.5 py-0.5">
            {language}
          </span>
        )}
      </div>
      {/* Code content */}
      <pre className="overflow-x-auto p-5 bg-[#080808]">
        <code className="text-[12px] font-mono text-[#b8b8b8] leading-relaxed whitespace-pre">
          {children.trimStart()}
        </code>
      </pre>
    </div>
  );
}

export function InlineCode({ children }: { children: ReactNode }) {
  return (
    <code className="font-mono text-[12px] text-[#f5c400] bg-[#111] border border-[#2d2d2d] px-1.5 py-0.5">
      {children}
    </code>
  );
}

export function Callout({
  type = "info",
  children,
}: {
  type?: "info" | "warning" | "danger" | "tip";
  children: ReactNode;
}) {
  const styles = {
    info: {
      border: "border-[#1d70b8]",
      bg: "bg-[#0a1520]",
      icon: "ℹ",
      iconColor: "text-[#1d70b8]",
    },
    warning: {
      border: "border-[#f5c400]",
      bg: "bg-[#1a1500]",
      icon: "⚠",
      iconColor: "text-[#f5c400]",
    },
    danger: {
      border: "border-[#e63946]",
      bg: "bg-[#1a0508]",
      icon: "✕",
      iconColor: "text-[#e63946]",
    },
    tip: {
      border: "border-[#2dc653]",
      bg: "bg-[#091510]",
      icon: "✓",
      iconColor: "text-[#2dc653]",
    },
  };
  const s = styles[type];

  return (
    <div className={`border-l-4 ${s.border} ${s.bg} px-4 py-3 mb-6 flex gap-3`}>
      <span className={`${s.iconColor} font-bold text-sm shrink-0 mt-px`} aria-hidden="true">
        {s.icon}
      </span>
      <div className="text-sm text-[#b8b8b8] leading-relaxed">{children}</div>
    </div>
  );
}

export function DocTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  return (
    <div className="mb-6 border border-[#2d2d2d] overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[#111] border-b border-[#2d2d2d]">
            {headers.map((h) => (
              <th
                key={h}
                className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-widest text-[#f5c400]"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#1a1a1a]">
          {rows.map((row, ri) => (
            <tr key={ri} className="hover:bg-[#111] transition-colors duration-100">
              {row.map((cell, ci) => (
                <td key={ci} className="px-4 py-3 text-[#b8b8b8] font-mono text-xs">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Badge({
  children,
  variant = "default",
}: {
  children: ReactNode;
  variant?: "default" | "get" | "post" | "patch" | "delete" | "ws";
}) {
  const colors = {
    default: "text-[#4a4a4a] border-[#2d2d2d]",
    get: "text-[#2dc653] border-[#2dc653] bg-[#091510]",
    post: "text-[#1d70b8] border-[#1d70b8] bg-[#0a1520]",
    patch: "text-[#f4501e] border-[#f4501e] bg-[#1a0a05]",
    delete: "text-[#e63946] border-[#e63946] bg-[#1a0508]",
    ws: "text-[#f5c400] border-[#f5c400] bg-[#1a1500]",
  };
  return (
    <span
      className={`text-[10px] font-bold uppercase tracking-widest border px-2 py-0.5 ${colors[variant]}`}
    >
      {children}
    </span>
  );
}

export function ApiEndpoint({
  method,
  path,
  description,
  auth = true,
}: {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  description?: string;
  auth?: boolean;
}) {
  const methodVariant: Record<string, "get" | "post" | "patch" | "delete"> = {
    GET: "get",
    POST: "post",
    PATCH: "patch",
    DELETE: "delete",
  };

  return (
    <div className="mb-4 border border-[#2d2d2d] overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-3 bg-[#111] border-b border-[#2d2d2d] flex-wrap">
        <Badge variant={methodVariant[method]}>{method}</Badge>
        <code className="font-mono text-sm text-[#e0e0e0]">{path}</code>
        {auth && (
          <span className="ml-auto text-[9px] font-bold uppercase tracking-widest text-[#4a4a4a] border border-[#2d2d2d] px-1.5 py-0.5">
            🔐 Auth
          </span>
        )}
      </div>
      {description && (
        <div className="px-4 py-3 bg-[#080808]">
          <p className="text-sm text-[#6b6b6b]">{description}</p>
        </div>
      )}
    </div>
  );
}

export function DocDivider() {
  return <div className="border-t-2 border-[#1a1a1a] my-10" />;
}

export function PrevNextNav({
  prev,
  next,
}: {
  prev?: { label: string; slug: string };
  next?: { label: string; slug: string };
}) {
  return (
    <div className="mt-16 pt-8 border-t-2 border-[#1a1a1a] flex items-center justify-between gap-4">
      {prev ? (
        <Link
          href={`/docs/${prev.slug}`}
          className="flex items-center gap-2 text-sm text-[#6b6b6b] hover:text-white transition-colors duration-100 group border border-[#2d2d2d] px-4 py-3 hover:border-[#f5c400]"
        >
          <span aria-hidden="true">←</span>
          <div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-[#4a4a4a] group-hover:text-[#f5c400] mb-0.5">
              Previous
            </p>
            <p>{prev.label}</p>
          </div>
        </Link>
      ) : (
        <div />
      )}
      {next && (
        <Link
          href={`/docs/${next.slug}`}
          className="flex items-center gap-2 text-sm text-[#6b6b6b] hover:text-white transition-colors duration-100 group border border-[#2d2d2d] px-4 py-3 hover:border-[#f5c400] text-right"
        >
          <div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-[#4a4a4a] group-hover:text-[#f5c400] mb-0.5">
              Next
            </p>
            <p>{next.label}</p>
          </div>
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  );
}
