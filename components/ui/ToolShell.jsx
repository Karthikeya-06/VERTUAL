"use client";

import Link from "next/link";
import { useEffect } from "react";
import { getTool, categoryMeta } from "@/lib/tools";
import { useApp } from "@/components/providers/AppProvider";
import Icon from "@/components/ui/Icon";

export default function ToolShell({ slug, children }) {
  const tool = getTool(slug);
  const { isFavorite, toggleFavorite, pushRecent } = useApp();

  useEffect(() => {
    if (tool) pushRecent(tool.slug);
  }, [tool, pushRecent]);

  if (!tool) return null;
  const cat = categoryMeta(tool.category);
  const fav = isFavorite(tool.slug);

  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8 pt-28 pb-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-[12px] text-muted mb-8">
        <Link href="/tools" className="hover:text-ink flex items-center gap-1.5">
          <Icon name="back" className="w-3.5 h-3.5" /> All tools
        </Link>
        <span>/</span>
        <Link href={`/category/${cat.id}`} className="hover:text-ink">{cat.name}</Link>
      </div>

      {/* Title row */}
      <div className="flex items-start justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <div className="flex items-center gap-3 mb-3">
            <span className="w-10 h-10 rounded-xl bg-paper-2 border border-line grid place-items-center text-ink-soft">
              <Icon name={tool.category} className="w-5 h-5" />
            </span>
            <span className="eyebrow">{cat.name}</span>
          </div>
          <h1 className="display text-5xl sm:text-6xl">{tool.name}</h1>
          <p className="mt-4 text-ink-soft text-[15px] leading-relaxed">{tool.blurb}</p>
        </div>
        <button
          onClick={() => toggleFavorite(tool.slug)}
          className={`shrink-0 h-10 px-4 rounded-full border flex items-center gap-2 text-[13px] transition-colors ${
            fav ? "bg-ink text-paper border-ink" : "border-line hover:border-ink"
          }`}
        >
          <Icon name={fav ? "starFilled" : "star"} className="w-4 h-4" />
          {fav ? "Saved" : "Save"}
        </button>
      </div>

      {/* Local-only badge */}
      <div className="inline-flex items-center gap-2 text-[11px] text-ink-soft bg-paper-2 border border-line rounded-full px-3 py-1.5 mb-8">
        <Icon name="lock" className="w-3.5 h-3.5 text-accent" />
        Runs entirely in your browser — nothing is uploaded.
      </div>

      <div className="tool-body">{children}</div>
    </div>
  );
}
