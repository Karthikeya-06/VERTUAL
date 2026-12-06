"use client";

import { useState, useMemo } from "react";
import ToolShell from "@/components/ui/ToolShell";

export default function Page() {
  const [text, setText] = useState("");
  const stats = useMemo(() => {
    const words = (text.trim().match(/\S+/g) || []).length;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, "").length;
    const sentences = (text.match(/[.!?]+(\s|$)/g) || []).length;
    const paragraphs = text.trim() ? text.trim().split(/\n{2,}/).length : 0;
    const lines = text ? text.split("\n").length : 0;
    const reading = Math.ceil(words / 200);
    return { words, chars, charsNoSpace, sentences, paragraphs, lines, reading };
  }, [text]);

  const tiles = [
    ["Words", stats.words], ["Characters", stats.chars], ["No spaces", stats.charsNoSpace],
    ["Sentences", stats.sentences], ["Paragraphs", stats.paragraphs], ["Lines", stats.lines],
  ];

  return (
    <ToolShell slug="word-counter">
      <div className="grid lg:grid-cols-[1fr_280px] gap-6">
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Start typing or paste your text…"
          className="w-full h-[60vh] p-5 rounded-2xl border border-line bg-paper text-[15px] leading-relaxed outline-none focus:border-ink resize-none" />
        <aside className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {tiles.map(([l, v]) => (
              <div key={l} className="rounded-2xl border border-line p-4">
                <div className="display text-3xl">{v}</div>
                <div className="text-[12px] text-muted mt-1">{l}</div>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-ink bg-ink text-paper p-5">
            <div className="display text-4xl">{stats.reading} min</div>
            <div className="text-[12px] text-paper/60 mt-1">reading time · ~200 wpm</div>
          </div>
        </aside>
      </div>
    </ToolShell>
  );
}
