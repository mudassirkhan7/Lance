import { ShieldAlert } from "lucide-react";
import { type Freelancer, RISK_SIGNALS } from "@/lib/freelancers";

function formatDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** Red "Account under review" panel listing every warning sign found on this account. */
export function RiskAlert({ freelancer: f }: { freelancer: Freelancer }) {
  if (f.riskFlags.length === 0) return null;
  const flags = [...f.riskFlags].sort((a, b) => b.detectedOn.localeCompare(a.detectedOn));

  return (
    <section className="mb-10 overflow-hidden rounded-2xl border-2 border-red-600 bg-red-50" aria-labelledby="risk-title">
      <div className="flex flex-wrap items-center gap-3 bg-red-600 px-5 py-3 text-white">
        <ShieldAlert className="h-5 w-5" />
        <h2 id="risk-title" className="font-semibold">Account under review: suspicious activity detected</h2>
        <span className="ml-auto rounded-full bg-white/20 px-3 py-0.5 text-sm font-medium">
          {flags.length} warning sign{flags.length === 1 ? "" : "s"}
        </span>
      </div>
      <div className="p-5">
        <p className="text-sm text-red-900">
          Lance&apos;s trust system flagged this account. Hiring, trials and payouts are paused until the owner re-verifies their
          ID. <strong>Don&apos;t send payments or personal details to this account.</strong>
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {flags.map((flag, i) => {
            const info = RISK_SIGNALS[flag.signal];
            return (
              <li key={i} className="rounded-xl border border-red-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <span className="font-semibold text-red-700">{info.label}</span>
                  <span className="shrink-0 text-xs text-muted">{formatDate(flag.detectedOn)}</span>
                </div>
                <p className="mt-1 text-sm">{flag.detail}</p>
                <p className="mt-2 text-xs text-muted">{info.description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
