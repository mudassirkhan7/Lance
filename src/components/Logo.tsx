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
const LOGO_URL: string = "https://scontent.fyzd1-3.fna.fbcdn.net/v/t1.15752-9/958083222_1196718562937195_7700819864497093313_n.jpg?_nc_cat=106&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=fc17b8&_nc_ohc=4VmB6iO15dEQ7kNvwENChLk&_nc_oc=AdrZ1XKsbCQsDIBB0YoZCZuzLeNMy66cVsYgaUt_yT7SHcRpD_NXbNS_ZNpH5gRMwPY&_nc_ad=z-m&_nc_cid=0&_nc_zt=23&_nc_ht=scontent.fyzd1-3.fna&_nc_ss=7a32e&oh=03_Q7cD7AGLtNkyduJRi-6RT-5zpz5w6iD8MkWEZcfwFDKC96Q8Mg&oe=6B4513DE";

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
      <span className="font-display text-2xl">Lance</span>
    </span>
  );
}
