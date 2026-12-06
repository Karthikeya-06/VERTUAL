"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { TOOLS, categoryMeta, LIVE_TOOLS } from "@/lib/tools";
import Icon from "@/components/ui/Icon";

export default function CommandPalette() {
  const { paletteOpen, setPaletteOpen } = useApp();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const router = useRouter();

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const pool = term
      ? TOOLS.filter(
          (t) =>
            t.name.toLowerCase().includes(term) ||
            t.blurb.toLowerCase().includes(term) ||
            t.category.includes(term) ||
            (t.tags || []).some((tg) => tg.includes(term))
        )
      : TOOLS;
    // live first
    return [...pool].sort((a, b) => Number(b.live) - Number(a.live)).slice(0, 40);
  }, [q]);

  useEffect(() => {
    if (paletteOpen) {
      setQ("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [paletteOpen]);

  useEffect(() => setActive(0), [q]);

  const go = (t) => {
    if (!t.live) return;
    setPaletteOpen(false);
    router.push(`/tools/${t.slug}`);
  };

  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    if (e.key === "Enter") { e.preventDefault(); results[active] && go(results[active]); }
  };

  if (!paletteOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4" onKeyDown={onKey}>
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={() => setPaletteOpen(false)} />
      <div className="relative w-full max-w-xl bg-paper rounded-2xl border border-line shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 h-14 border-b border-line">
          <Icon name="search" className="w-4.5 h-4.5 text-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Search ${LIVE_TOOLS.length} live tools…`}
            className="flex-1 bg-transparent outline-none text-[15px] placeholder:text-muted"
          />
          <button onClick={() => setPaletteOpen(false)} className="text-muted hover:text-ink">
            <Icon name="close" className="w-4 h-4" />
          </button>
        </div>
        <div className="max-h-[52vh] overflow-y-auto py-2">
          {results.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-muted">No tool matches “{q}”.</p>
          )}
          {results.map((t, i) => (
            <button
              key={t.slug}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(t)}
              disabled={!t.live}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-left ${
                i === active ? "bg-paper-2" : ""
              } ${t.live ? "" : "opacity-45 cursor-default"}`}
            >
              <span className="w-8 h-8 rounded-lg bg-paper border border-line grid place-items-center text-ink-soft shrink-0">
                <Icon name={t.category} className="w-4 h-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium truncate">{t.name}</span>
                <span className="block text-xs text-muted truncate">{t.blurb}</span>
              </span>
              <span className="text-[10px] eyebrow text-muted">{categoryMeta(t.category)?.name}</span>
              {!t.live && <span className="text-[10px] text-muted ml-1">soon</span>}
            </button>
          ))}
        </div>
        <div className="px-4 h-10 border-t border-line flex items-center gap-4 text-[11px] text-muted">
          <span>↑↓ navigate</span><span>↵ open</span><span>esc close</span>
        </div>
      </div>
    </div>
  );
}
