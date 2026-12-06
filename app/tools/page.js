"use client";

import { useState, useMemo } from "react";
import { CATEGORIES, TOOLS, TOTAL_TOOLS, LIVE_TOOLS } from "@/lib/tools";
import ToolCard from "@/components/ui/ToolCard";
import Icon from "@/components/ui/Icon";

export default function AllTools() {
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return TOOLS.filter((t) => {
      if (cat !== "all" && t.category !== cat) return false;
      if (!term) return true;
      return (
        t.name.toLowerCase().includes(term) ||
        t.blurb.toLowerCase().includes(term) ||
        (t.tags || []).some((tg) => tg.includes(term))
      );
    });
  }, [cat, q]);

  return (
    <div className="mx-auto max-w-[1400px] px-5 sm:px-8 pt-28 pb-10">
      <p className="eyebrow mb-3">The library</p>
      <h1 className="display text-6xl sm:text-7xl mb-4">All tools</h1>
      <p className="text-ink-soft max-w-xl text-[15px]">
        {TOTAL_TOOLS} tools across nine categories — {LIVE_TOOLS.length} live today, more on the way.
        Everything runs in your browser.
      </p>

      {/* Controls */}
      <div className="mt-10 mb-10 flex flex-col gap-5">
        <div className="relative max-w-md">
          <Icon name="search" className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter tools…"
            className="w-full h-11 pl-11 pr-4 rounded-full bg-paper border border-line focus:border-ink outline-none text-[14px]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Chip active={cat === "all"} onClick={() => setCat("all")}>All</Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>{c.name}</Chip>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {list.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>
      {list.length === 0 && <p className="text-muted py-16 text-center">No tools match that filter.</p>}
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`h-9 px-4 rounded-full text-[13px] border transition-colors ${
        active ? "bg-ink text-paper border-ink" : "border-line hover:border-ink text-ink-soft"
      }`}
    >
      {children}
    </button>
  );
}
