"use client";

import { useState } from "react";

// ─────────────────────────────────────────────────────────────
// 👉 PUT YOUR LOGO HERE
// Paste an image link between the quotes, for example:
//   "https://example.com/my-logo.png"   (a web link), or
//   "/logo.png"                         (a file saved as public/logo.png)
// Leave it as "" to keep the default checkmark logo.
// Square images look best. The logo is always shown 32×32 with rounded corners.
// ─────────────────────────────────────────────────────────────
const LOGO_URL: string = "";

export function Logo() {
  // If the link is broken or can't load, fall back to the checkmark.
  const [failed, setFailed] = useState(false);
  const showImage = LOGO_URL !== "" && !failed;

  return (
    <span className="flex items-center gap-2">
      {showImage ? (
        <img
          src={LOGO_URL}
          alt=""
          onError={() => setFailed(true)}
          className="h-8 w-8 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-ink text-paper">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12.5l4.5 4.5L19 7" />
          </svg>
        </span>
      )}
      <span className="font-display text-2xl">Vouch</span>
    </span>
  );
}
