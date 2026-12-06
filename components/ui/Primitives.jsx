"use client";

import { useRef, useState, useCallback } from "react";
import Icon from "@/components/ui/Icon";

export function Button({ children, variant = "primary", className = "", ...props }) {
  const base =
    "inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full text-[14px] font-medium transition-all disabled:opacity-40 disabled:pointer-events-none";
  const styles = {
    primary: "bg-ink text-paper hover:bg-accent",
    ghost: "border border-line hover:border-ink text-ink",
    accent: "bg-accent text-paper hover:brightness-110",
    dark: "bg-film text-film-paper hover:bg-ink",
  };
  return (
    <button className={`${base} ${styles[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Panel({ children, className = "" }) {
  return (
    <div className={`bg-paper rounded-2xl border border-line p-6 ${className}`}>{children}</div>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-[12px] font-medium text-ink-soft">{label}</span>
        {hint && <span className="text-[11px] text-muted">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

export function CopyButton({ value, label = "Copy" }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      setTimeout(() => setDone(false), 1400);
    } catch {}
  };
  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-line hover:border-ink text-[12px] transition-colors"
    >
      <Icon name={done ? "check" : "copy"} className="w-3.5 h-3.5" />
      {done ? "Copied" : label}
    </button>
  );
}

export function FileDrop({ onFiles, accept, multiple = false, label = "Drop a file", hint }) {
  const inputRef = useRef(null);
  const [over, setOver] = useState(false);

  const handle = useCallback(
    (fileList) => {
      const files = Array.from(fileList || []);
      if (files.length) onFiles(multiple ? files : [files[0]]);
    },
    [onFiles, multiple]
  );

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files); }}
      onClick={() => inputRef.current?.click()}
      className={`cursor-pointer rounded-2xl border-2 border-dashed transition-colors p-10 sm:p-14 text-center ${
        over ? "border-accent bg-accent/5" : "border-line hover:border-ink/40 bg-paper-2/40"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => handle(e.target.files)}
      />
      <span className="mx-auto mb-4 w-12 h-12 rounded-full bg-paper border border-line grid place-items-center text-ink-soft">
        <Icon name="upload" className="w-5 h-5" />
      </span>
      <p className="text-[15px] font-medium">{label}</p>
      <p className="text-[13px] text-muted mt-1">{hint || "or click to choose"}</p>
    </div>
  );
}
