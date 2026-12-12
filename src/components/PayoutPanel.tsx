import { Zap } from "lucide-react";

/** Visual comparison of Vouch's 24-hour payouts vs. the industry-standard 14-day hold. */
export function PayoutPanel() {
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center gap-2 font-semibold">
        <Zap className="h-4 w-4 text-accent" fill="currentColor" /> Fast payouts
      </div>
      <p className="mt-1 text-sm text-muted">This freelancer gets paid the day after you approve the work.</p>
      <div className="mt-4 space-y-3 text-sm">
        <div>
          <div className="mb-1 flex justify-between">
            <span className="font-medium">Vouch</span>
            <span className="font-semibold text-human">24 hours</span>
          </div>
          <div className="h-2.5 rounded-full bg-line">
            <div className="h-2.5 w-[7%] rounded-full bg-human" />
          </div>
        </div>
        <div>
          <div className="mb-1 flex justify-between text-muted">
            <span>Typical marketplaces</span>
            <span>14 days</span>
          </div>
          <div className="h-2.5 rounded-full bg-line">
            <div className="h-2.5 w-full rounded-full bg-muted/40" />
          </div>
        </div>
      </div>
    </div>
  );
}
