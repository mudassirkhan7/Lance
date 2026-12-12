"use client";

import { animate, motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { Heart, RotateCcw, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { HumanMadeTag, Stars, VerifiedBadge } from "@/components/Badges";
import { SafeImage } from "@/components/SafeImage";
import type { Freelancer } from "@/lib/freelancers";

const SWIPE_DISTANCE = 120; // pixels a card must be dragged to count as a swipe

export function SwipeDeck({ freelancers }: { freelancers: Freelancer[] }) {
  const [index, setIndex] = useState(0);
  const [contacted, setContacted] = useState<Freelancer[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const current = freelancers[index];
  const next = freelancers[index + 1];

  function handleSwipe(direction: "left" | "right") {
    if (!current) return;
    if (direction === "right") {
      setContacted((c) => [...c, current]);
      setToast(`Message request sent to ${current.name}`);
      setTimeout(() => setToast(null), 2200);
    }
    setIndex((i) => i + 1);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
      <div className="flex flex-col items-center">
        <div className="relative h-[560px] w-full max-w-sm">
          {next && <Card key={next.id} freelancer={next} isTop={false} onSwipe={() => {}} />}
          {current ? (
            <Card key={current.id} freelancer={current} isTop onSwipe={handleSwipe} />
          ) : (
            <div className="grid h-full place-items-center rounded-3xl border border-dashed border-line bg-white p-8 text-center">
              <div>
                <p className="font-display text-3xl">You&apos;ve seen everyone</p>
                <p className="mt-2 text-sm text-muted">Start over, or try describing what you need in Search.</p>
                <button onClick={() => setIndex(0)} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 font-semibold text-paper">
                  <RotateCcw className="h-4 w-4" /> Start over
                </button>
              </div>
            </div>
          )}
        </div>

        {current && (
          <div className="mt-6 flex items-center gap-6">
            <button onClick={() => handleSwipe("left")} aria-label="Skip" className="grid h-16 w-16 place-items-center rounded-full border border-line bg-white shadow-sm transition hover:scale-105">
              <X className="h-7 w-7 text-muted" />
            </button>
            <button onClick={() => handleSwipe("right")} aria-label="Contact" className="grid h-16 w-16 place-items-center rounded-full bg-accent shadow-lg shadow-accent/30 transition hover:scale-105">
              <Heart className="h-7 w-7 text-white" fill="currentColor" />
            </button>
          </div>
        )}
        <p className="mt-3 text-xs text-muted">Tip: drag the card, or use the buttons</p>
      </div>

      <aside className="rounded-2xl border border-line bg-white p-5 lg:self-start">
        <div className="font-semibold">Your shortlist ({contacted.length})</div>
        {contacted.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Freelancers you swipe right on show up here.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {contacted.map((f) => (
              <li key={f.id}>
                <Link href={`/freelancer/${f.id}`} className="flex items-center gap-3 rounded-xl p-1 hover:bg-ink/5">
                  <SafeImage src={f.avatarUrl} label={f.name} alt="" className="h-10 w-10 rounded-full object-cover" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold">{f.name}</div>
                    <div className="truncate text-xs text-muted">{f.category}</div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-paper shadow-xl">{toast}</div>
      )}
    </div>
  );
}

function Card({ freelancer: f, isTop, onSwipe }: { freelancer: Freelancer; isTop: boolean; onSwipe: (d: "left" | "right") => void }) {
  const router = useRouter();
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-250, 250], [-14, 14]);
  const contactOpacity = useTransform(x, [30, SWIPE_DISTANCE], [0, 1]);
  const skipOpacity = useTransform(x, [-SWIPE_DISTANCE, -30], [1, 0]);
  const dragged = useRef(false);

  async function onDragEnd(_: unknown, info: PanInfo) {
    const dir = info.offset.x > SWIPE_DISTANCE ? "right" : info.offset.x < -SWIPE_DISTANCE ? "left" : null;
    if (dir) {
      await animate(x, dir === "right" ? 600 : -600, { duration: 0.25 });
      onSwipe(dir);
    } else {
      animate(x, 0, { type: "spring", stiffness: 400, damping: 30 });
    }
  }

  return (
    <motion.div
      className={`absolute inset-0 select-none overflow-hidden rounded-3xl bg-ink shadow-2xl shadow-ink/20 ${isTop ? "cursor-grab active:cursor-grabbing" : "pointer-events-none scale-[0.96] opacity-70"}`}
      style={isTop ? { x, rotate } : undefined}
      drag={isTop ? "x" : false}
      dragSnapToOrigin={false}
      onDragStart={() => (dragged.current = true)}
      onDragEnd={onDragEnd}
      onTap={() => {
        // A tap (not a drag) opens the full profile.
        if (!dragged.current) router.push(`/freelancer/${f.id}`);
        dragged.current = false;
      }}
      initial={isTop ? { scale: 0.96, opacity: 0.7 } : false}
      animate={isTop ? { scale: 1, opacity: 1 } : undefined}
    >
      <SafeImage src={f.coverImageUrl} label={f.name} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

      {isTop && (
        <>
          <motion.div style={{ opacity: contactOpacity }} className="absolute left-6 top-8 -rotate-12 rounded-lg border-4 border-human px-3 py-1 text-2xl font-black uppercase text-human">
            Contact
          </motion.div>
          <motion.div style={{ opacity: skipOpacity }} className="absolute right-6 top-8 rotate-12 rounded-lg border-4 border-accent px-3 py-1 text-2xl font-black uppercase text-accent">
            Skip
          </motion.div>
        </>
      )}

      {f.humanMade && <HumanMadeTag className="absolute right-4 top-4 bg-white/90" />}

      <div className="absolute inset-x-0 bottom-0 p-6 text-white">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-semibold">{f.name}</h2>
          <span className="rounded-full bg-white p-0.5"><VerifiedBadge freelancer={f} /></span>
        </div>
        <p className="mt-1 text-white/85">{f.headline}</p>
        <div className="mt-3 flex items-center gap-3 text-sm text-white/80">
          <span className="[&_*]:text-white"><Stars rating={f.rating} count={f.reviewCount} /></span>
          <span>·</span>
          <span>From ${f.startingPrice}</span>
          <span>·</span>
          <span className="truncate">{f.location}</span>
        </div>
        <div className="mt-3 flex gap-2 overflow-hidden">
          {f.portfolio.slice(0, 3).map((p) => (
            <SafeImage key={p.imageUrl} src={p.imageUrl} label={p.title} alt={p.title} draggable={false} className="h-14 w-14 rounded-lg object-cover ring-2 ring-white/30" />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
