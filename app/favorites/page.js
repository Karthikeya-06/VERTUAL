"use client";

import Link from "next/link";
import { useApp } from "@/components/providers/AppProvider";
import { getTool } from "@/lib/tools";
import ToolCard from "@/components/ui/ToolCard";
import Icon from "@/components/ui/Icon";

export default function FavoritesPage() {
  const { favorites, recents, ready } = useApp();
  const favTools = favorites.map(getTool).filter(Boolean);
  const recentTools = recents.map(getTool).filter(Boolean);

  return (
    <div className="mx-auto max-w-[1400px] px-5 sm:px-8 pt-28 pb-10">
      <p className="eyebrow mb-3">Your space</p>
      <h1 className="display text-6xl sm:text-7xl mb-10">Saved & recent</h1>

      <Section title="Favorites" empty={ready && favTools.length === 0} emptyText="Tap “Save” on any tool to pin it here.">
        {favTools.map((t) => <ToolCard key={t.slug} tool={t} />)}
      </Section>

      <Section title="Recently used" empty={ready && recentTools.length === 0} emptyText="Tools you open will show up here.">
        {recentTools.map((t) => <ToolCard key={t.slug} tool={t} />)}
      </Section>

      {!ready && <p className="text-muted">Loading your browser storage…</p>}
    </div>
  );
}

function Section({ title, children, empty, emptyText }) {
  return (
    <div className="mb-16">
      <h2 className="text-xl font-medium mb-5 flex items-center gap-2">
        <Icon name="star" className="w-4.5 h-4.5 text-accent" /> {title}
      </h2>
      {empty ? (
        <div className="rounded-2xl border border-dashed border-line p-12 text-center text-muted text-sm">
          {emptyText}{" "}
          <Link href="/tools" className="text-ink link-sweep">Browse tools</Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">{children}</div>
      )}
    </div>
  );
}
