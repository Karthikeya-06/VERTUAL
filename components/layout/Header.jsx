"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/components/providers/AppProvider";
import Icon from "@/components/ui/Icon";
import { SUPPORT } from "@/lib/site";

export default function Header() {
  const { setPaletteOpen, theme, toggleTheme } = useApp();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled ? "bg-paper/85 backdrop-blur-md border-b border-line" : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="w-7 h-7 rounded-full bg-ink text-paper grid place-items-center text-[13px] font-serif">V</span>
          <span className="text-[15px] tracking-tight font-medium">Vertual</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-[13.5px] text-ink-soft">
          <Link href="/tools" className="link-sweep hover:text-ink transition-colors">All tools</Link>
          <Link href="/#categories" className="link-sweep hover:text-ink transition-colors">Categories</Link>
          <Link href="/tools/video-editor" className="link-sweep hover:text-ink transition-colors">Video editor</Link>
          <Link href="/#privacy" className="link-sweep hover:text-ink transition-colors">How it works</Link>
          <Link href="/#support" className="link-sweep hover:text-ink transition-colors">Support</Link>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setPaletteOpen(true)}
            className="flex items-center gap-2.5 h-9 pl-3 pr-2.5 rounded-full border border-line hover:border-ink transition-colors text-ink-soft hover:text-ink"
          >
            <Icon name="search" className="w-4 h-4" />
            <span className="hidden sm:inline text-[13px]">Search</span>
            <kbd className="hidden sm:flex items-center h-5 px-1.5 rounded bg-paper-2 text-[10px] text-muted border border-line">⌘K</kbd>
          </button>
          <Link
            href="/favorites"
            className="h-9 w-9 grid place-items-center rounded-full border border-line hover:border-ink hover:text-ink text-ink-soft transition-colors"
            aria-label="Favorites"
          >
            <Icon name="star" className="w-4 h-4" />
          </Link>
          <button
            onClick={toggleTheme}
            className="h-9 w-9 grid place-items-center rounded-full border border-line hover:border-ink hover:text-ink text-ink-soft transition-colors"
            aria-label="Toggle light / dark theme"
            title="Toggle theme"
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} className="w-4 h-4" />
          </button>
          {SUPPORT.enabled && (
            <a
              href={SUPPORT.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 h-9 pl-3 pr-3.5 rounded-full bg-accent text-white hover:brightness-110 transition-all text-[13px] font-medium"
              aria-label={SUPPORT.label}
            >
              <Icon name="coffee" className="w-4 h-4" /> Support
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
