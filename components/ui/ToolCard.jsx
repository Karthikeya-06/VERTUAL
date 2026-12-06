"use client";

import Link from "next/link";
import Icon from "@/components/ui/Icon";

export default function ToolCard({ tool, index }) {
  const body = (
    <div
      className={`tool-card group relative h-full rounded-2xl border p-6 flex flex-col ${
        tool.live ? "border-line bg-paper" : "border-line/60 bg-paper-2/30"
      }`}
    >
      <div className="flex items-center justify-between mb-5">
        <span className="w-10 h-10 rounded-xl bg-paper-2 border border-line grid place-items-center text-ink-soft group-hover:text-accent transition-colors">
          <Icon name={tool.category} className="w-5 h-5" />
        </span>
        {typeof index === "number" && (
          <span className="serif text-[13px] text-muted">{String(index + 1).padStart(2, "0")}</span>
        )}
        {!tool.live && <span className="text-[10px] eyebrow text-muted">In the works</span>}
      </div>
      <h3 className="text-[16px] font-medium mb-1.5 flex items-center gap-1.5">
        {tool.name}
        {tool.featured && <span className="w-1.5 h-1.5 rounded-full bg-accent" />}
      </h3>
      <p className="text-[13px] text-muted leading-relaxed flex-1">{tool.blurb}</p>
      {tool.live && (
        <span className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] text-ink-soft group-hover:text-accent transition-colors">
          Open <Icon name="arrow" className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </span>
      )}
    </div>
  );

  if (!tool.live) return <div className="opacity-70">{body}</div>;
  return <Link href={`/tools/${tool.slug}`}>{body}</Link>;
}
