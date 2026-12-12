"use client";

import { useEffect, useRef, useState } from "react";

// Warm colour pairs for the fallback tile. The same label always gets the same colours.
const GRADIENTS = [
  ["#ff5a36", "#ffb199"],
  ["#1570ef", "#84caff"],
  ["#0f8a5f", "#8ee0bd"],
  ["#7a5af8", "#c3b5fd"],
  ["#b54708", "#fec84b"],
  ["#c11574", "#faa7e0"],
];

function pick(label: string) {
  let h = 0;
  for (const ch of label) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
}

function initials(label: string) {
  return label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

/**
 * An <img> that never shows a broken-image icon.
 * If the picture can't load (bad link, blocked site, no Wi-Fi), it shows a
 * coloured tile with initials instead, so the demo still looks polished.
 */
export function SafeImage({
  src,
  alt,
  label,
  className = "",
  fallbackClassName = "",
  draggable,
}: {
  src: string;
  alt: string;
  /** Text used for the fallback tile, usually the freelancer's name or the piece's title. */
  label: string;
  className?: string;
  /** Extra classes only for the fallback, e.g. an aspect ratio when the image has no fixed height. */
  fallbackClassName?: string;
  draggable?: boolean;
}) {
  const [failed, setFailed] = useState(!src);
  const ref = useRef<HTMLImageElement>(null);

  // The image may fail before React is ready to hear about it, so check once on load too.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) {
    const [from, to] = pick(label);
    return (
      <div
        role="img"
        aria-label={alt || label}
        className={`grid place-items-center overflow-hidden ${className} ${fallbackClassName}`}
        style={{ background: `linear-gradient(135deg, ${from}, ${to})`, containerType: "size" }}
      >
        <span className="font-display text-white/90" style={{ fontSize: "clamp(0.75rem, 35cqmin, 8rem)" }}>
          {initials(label)}
        </span>
      </div>
    );
  }

  return <img ref={ref} src={src} alt={alt} className={className} draggable={draggable} onError={() => setFailed(true)} />;
}
