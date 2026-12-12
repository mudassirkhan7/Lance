import Link from "next/link";
import type { Freelancer } from "@/lib/freelancers";
import { HumanMadeTag, Stars, VerifiedBadge } from "./Badges";
import { SafeImage } from "./SafeImage";

export function FreelancerCard({ freelancer: f, reason }: { freelancer: Freelancer; reason?: string }) {
  return (
    <Link
      href={`/freelancer/${f.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-ink/5"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-line">
        <SafeImage src={f.coverImageUrl} label={f.name} alt={`${f.name} — ${f.headline}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        {f.humanMade && <HumanMadeTag className="absolute left-3 top-3 bg-white/90 backdrop-blur" />}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2">
          <SafeImage src={f.avatarUrl} label={f.name} alt="" className="h-8 w-8 rounded-full object-cover" />
          <span className="font-semibold">{f.name}</span>
          <VerifiedBadge freelancer={f} />
        </div>
        <p className="line-clamp-2 text-sm text-ink/80">{f.headline}</p>
        {reason && (
          <p className="rounded-lg bg-accent/8 px-3 py-2 text-sm text-ink/90">
            <span className="font-semibold text-accent-dark">Why: </span>
            {reason}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between pt-2 text-sm">
          <Stars rating={f.rating} count={f.reviewCount} />
          <span className="text-muted">
            From <span className="font-semibold text-ink">${f.startingPrice}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
