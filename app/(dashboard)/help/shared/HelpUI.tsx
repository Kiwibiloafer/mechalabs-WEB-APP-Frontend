"use client";

import { useState } from "react";

export function CopyButton({ text, id }: { text: string; id: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      id={`copy-${id}`}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 border-2 border-black bg-white hover:bg-black hover:text-white transition-colors"
      aria-label="Copy"
    >
      {copied ? "✓ Copied" : "Copy"}
    </button>
  );
}

export function Code({ code, lang, id }: { code: string; lang: string; id: string }) {
  return (
    <div className="border-2 border-black overflow-hidden">
      <div className="bg-black flex items-center justify-between px-4 py-2">
        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#909090]">
          {lang}
        </span>
        <CopyButton text={code} id={id} />
      </div>
      <pre className="bg-[#0d0d0d] text-[#e8e8e8] text-xs font-mono p-4 overflow-x-auto leading-relaxed whitespace-pre">
        {code}
      </pre>
    </div>
  );
}

export function Tag({ label }: { label: string }) {
  return (
    <div className="inline-block bg-[#f5c400] px-2 py-1 mb-2">
      <span className="text-[10px] font-bold uppercase tracking-widest text-black">{label}</span>
    </div>
  );
}

export function Tip({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-l-4 border-[#f5c400] pl-4 py-2 bg-[#fffae8]">
      <p className="text-[11px] text-[#4b4b4b] leading-relaxed">{children}</p>
    </div>
  );
}
