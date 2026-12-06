"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { TOTAL_TOOLS } from "@/lib/tools";
import { Button } from "@/components/ui/Primitives";

export default function Hero() {
  const root = useRef(null);
  const cube = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.from(".h-line > *", { yPercent: 120, duration: 1.1, stagger: 0.08 })
        .from(".h-sub", { opacity: 0, y: 20, duration: 0.8 }, "-=0.5")
        .from(".h-cta", { opacity: 0, y: 16, duration: 0.6, stagger: 0.1 }, "-=0.4")
        .from(".h-meta", { opacity: 0, duration: 0.8 }, "-=0.3");
    }, root);
    return () => ctx.revert();
  }, []);

  // Continuous slow rotation of the 3D wireframe "lens"
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anim = gsap.to(cube.current, {
      rotateY: 360,
      rotateX: 18,
      duration: 22,
      repeat: -1,
      ease: "none",
    });
    return () => anim.kill();
  }, []);

  return (
    <section ref={root} className="relative overflow-hidden">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 pt-28 sm:pt-36 pb-20">
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-12 items-center">
          <div>
            <div className="h-meta flex items-center gap-4 mb-8">
              <span className="eyebrow">Vertual Studio</span>
              <span className="w-10 h-px bg-line" />
              <span className="text-[12px] text-muted">{TOTAL_TOOLS}+ browser-native tools</span>
            </div>

            <h1 className="display text-[clamp(3rem,9vw,8rem)]">
              <span className="h-line block overflow-hidden"><span className="block">Every creative</span></span>
              <span className="h-line block overflow-hidden"><span className="block">tool, right in</span></span>
              <span className="h-line block overflow-hidden">
                <span className="block">your <span className="italic text-accent">browser.</span></span>
              </span>
            </h1>

            <p className="h-sub mt-8 max-w-md text-[16px] leading-relaxed text-ink-soft">
              Video editing with effects and transitions, audio, images, PDFs, data and
              developer tools — all processed on your device. No sign-up. No upload. Nothing
              ever leaves your machine.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href="/tools/video-editor" className="h-cta">
                <Button variant="primary">Open the video editor</Button>
              </Link>
              <Link href="/tools" className="h-cta">
                <Button variant="ghost">Browse all tools</Button>
              </Link>
            </div>
          </div>

          {/* 3D wireframe "lens" — a nod to the real-time film camera */}
          <div className="h-meta relative hidden lg:flex items-center justify-center" style={{ perspective: "900px" }}>
            <div ref={cube} className="relative w-56 h-56" style={{ transformStyle: "preserve-3d" }}>
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="absolute inset-0 rounded-full border border-ink/25"
                  style={{ transform: `rotateY(${i * 45}deg)` }}
                />
              ))}
              <div className="absolute inset-8 rounded-full border border-accent/40" style={{ transform: "rotateX(90deg)" }} />
              <div className="absolute inset-0 grid place-items-center">
                <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent/30 backdrop-blur-sm" />
              </div>
            </div>
            <div className="absolute -z-10 w-72 h-72 rounded-full bg-accent-soft/10 blur-3xl" />
          </div>
        </div>
      </div>
      <div className="hairline mx-auto max-w-[1400px]" />
    </section>
  );
}
