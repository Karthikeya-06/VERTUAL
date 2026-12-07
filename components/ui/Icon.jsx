// Monoline icon set. Usage: <Icon name="video" className="w-5 h-5" />
const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" };

const PATHS = {
  video: <><rect x="2.5" y="5" width="13" height="14" rx="2" {...P} /><path d="M15.5 10l6-3v10l-6-3" {...P} /></>,
  audio: <><path d="M4 9v6M8 5v14M12 8v8M16 4v16M20 10v4" {...P} /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" {...P} /><circle cx="8.5" cy="9.5" r="1.6" {...P} /><path d="M21 16l-5-5-8 8" {...P} /></>,
  pdf: <><path d="M6 2h8l4 4v16H6z" {...P} /><path d="M14 2v4h4" {...P} /><path d="M9 13h6M9 17h4" {...P} /></>,
  data: <><ellipse cx="12" cy="5.5" rx="7" ry="3" {...P} /><path d="M5 5.5v13c0 1.6 3.1 3 7 3s7-1.4 7-3v-13" {...P} /><path d="M5 12c0 1.6 3.1 3 7 3s7-1.4 7-3" {...P} /></>,
  developer: <><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13 4l-2 16" {...P} /></>,
  text: <><path d="M5 5h14M5 5v2M12 5v14M9 19h6" {...P} /></>,
  design: <><circle cx="12" cy="12" r="9" {...P} /><circle cx="8.5" cy="9" r="1.2" fill="currentColor" stroke="none" /><circle cx="15.5" cy="9" r="1.2" fill="currentColor" stroke="none" /><circle cx="9" cy="15" r="1.2" fill="currentColor" stroke="none" /></>,
  utilities: <><path d="M14.5 5.5a4 4 0 00-5.2 5.2L3 17v4h4l6.3-6.3a4 4 0 005.2-5.2l-2.8 2.8-2.4-.4-.4-2.4z" {...P} /></>,
  search: <><circle cx="11" cy="11" r="7" {...P} /><path d="M21 21l-4.3-4.3" {...P} /></>,
  star: <path d="M12 3l2.6 5.6L21 9.4l-4.5 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L3 9.4l6.4-.8z" {...P} />,
  starFilled: <path d="M12 3l2.6 5.6L21 9.4l-4.5 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L3 9.4l6.4-.8z" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />,
  close: <path d="M6 6l12 12M18 6L6 18" {...P} />,
  upload: <><path d="M12 16V4M12 4l-5 5M12 4l5 5" {...P} /><path d="M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" {...P} /></>,
  download: <><path d="M12 4v12M12 16l-5-5M12 16l5-5" {...P} /><path d="M4 18v1a1 1 0 001 1h14a1 1 0 001-1v-1" {...P} /></>,
  back: <path d="M15 5l-7 7 7 7" {...P} />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" {...P} />,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" {...P} /><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2" {...P} /></>,
  check: <path d="M4 12l5 5L20 6" {...P} />,
  play: <path d="M7 5l12 7-12 7z" {...P} />,
  pause: <><path d="M8 5v14M16 5v14" {...P} /></>,
  scissors: <><circle cx="6" cy="7" r="2.5" {...P} /><circle cx="6" cy="17" r="2.5" {...P} /><path d="M8.5 8.5L20 17M8.5 15.5L20 7" {...P} /></>,
  plus: <path d="M12 5v14M5 12h14" {...P} />,
  grid: <><rect x="4" y="4" width="6" height="6" rx="1" {...P} /><rect x="14" y="4" width="6" height="6" rx="1" {...P} /><rect x="4" y="14" width="6" height="6" rx="1" {...P} /><rect x="14" y="14" width="6" height="6" rx="1" {...P} /></>,
  lock: <><rect x="5" y="10" width="14" height="10" rx="2" {...P} /><path d="M8 10V7a4 4 0 018 0v3" {...P} /></>,
  sparkle: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" {...P} />,
  sun: <><circle cx="12" cy="12" r="4" {...P} /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" {...P} /></>,
  moon: <path d="M20 14.5A8 8 0 019.5 4 7 7 0 1020 14.5z" {...P} />,
  heart: <path d="M12 20s-7-4.5-9.3-9A4.6 4.6 0 0112 6a4.6 4.6 0 019.3 5c-2.3 4.5-9.3 9-9.3 9z" {...P} />,
  coffee: <><path d="M4 8h12v5a4 4 0 01-4 4H8a4 4 0 01-4-4z" {...P} /><path d="M16 9h2.5a2.5 2.5 0 010 5H16" {...P} /><path d="M7 3c0 1-1 1.5-1 2.5M11 3c0 1-1 1.5-1 2.5" {...P} /></>,
  volume: <><path d="M4 9v6h4l5 4V5L8 9H4z" {...P} /><path d="M16.5 8.5a4 4 0 010 7M19 6a7 7 0 010 12" {...P} /></>,
  mute: <><path d="M4 9v6h4l5 4V5L8 9H4z" {...P} /><path d="M17 9l4 4M21 9l-4 4" {...P} /></>,
  razor: <><path d="M3 4l10 10M3 20l7-7" {...P} /><circle cx="16.5" cy="7.5" r="2.5" {...P} /><circle cx="16.5" cy="16.5" r="2.5" {...P} /></>,
  trash: <><path d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M6 7l1 13a1 1 0 001 1h8a1 1 0 001-1l1-13" {...P} /></>,
  duplicate: <><rect x="8" y="8" width="12" height="12" rx="2" {...P} /><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2" {...P} /></>,
  keyboard: <><rect x="2.5" y="6" width="19" height="12" rx="2" {...P} /><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8" {...P} /></>,
};

export default function Icon({ name, className = "w-5 h-5" }) {
  const body = PATHS[name] || PATHS.utilities;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {body}
    </svg>
  );
}
