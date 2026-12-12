import { BadgeCheck, Hand, ShieldAlert } from "lucide-react";
import { type Freelancer, getVerificationStatus } from "@/lib/freelancers";

/** Blue "Verified Human" badge — only shown while ID verification is current. */
export function VerifiedBadge({ freelancer, size = "sm" }: { freelancer: Freelancer; size?: "sm" | "lg" }) {
  const status = getVerificationStatus(freelancer);
  if (status.state === "verified") {
    const months = Math.max(1, Math.round(status.daysLeft / 30));
    return (
      <span
        title={`ID verified · renews in ${months} month${months === 1 ? "" : "s"}`}
        className={`inline-flex items-center gap-1 font-medium text-trust ${size === "lg" ? "text-sm" : "text-xs"}`}
      >
        <BadgeCheck className={size === "lg" ? "h-5 w-5" : "h-4 w-4"} fill="currentColor" stroke="white" />
        {size === "lg" ? "Verified Human" : <span className="sr-only">Verified Human</span>}
      </span>
    );
  }
  if (size === "sm") return null;
  return (
    <span className="inline-flex items-center gap-1 text-sm font-medium text-muted">
      <ShieldAlert className="h-4 w-4" />
      {status.state === "expired" ? "Verification expired" : "Not yet verified"}
    </span>
  );
}

/** Green "Human-made" tag — work passed the authenticity scan (no stock / AI-generated pieces). */
export function HumanMadeTag({ className = "" }: { className?: string }) {
  return (
    <span
      title="Portfolio scanned: no stock images or AI-generated work detected"
      className={`inline-flex items-center gap-1 rounded-full bg-human/10 px-2.5 py-1 text-xs font-medium text-human ${className}`}
    >
      <Hand className="h-3.5 w-3.5" /> Human-made
    </span>
  );
}

export function Stars({ rating, count }: { rating: number; count: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <span className="text-accent">★</span>
      <span className="font-semibold">{rating.toFixed(1)}</span>
      <span className="text-muted">({count})</span>
    </span>
  );
}
