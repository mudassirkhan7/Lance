import { Clock, Globe, MapPin, MessageCircle, Package, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HumanMadeTag, Stars, VerifiedBadge } from "@/components/Badges";
import { PayoutPanel } from "@/components/PayoutPanel";
import { SafeImage } from "@/components/SafeImage";
import { RiskAlert } from "@/components/RiskAlert";
import { getFreelancer, getVerificationStatus, isUnderReview } from "@/lib/freelancers";

export default async function FreelancerPage({ params }: PageProps<"/freelancer/[id]">) {
  const { id } = await params;
  const f = getFreelancer(id);
  if (!f) notFound();
  const status = getVerificationStatus(f);
  const underReview = isUnderReview(f);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <RiskAlert freelancer={f} />
      <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
        <div>
          <div className="flex items-start gap-5">
            <SafeImage src={f.avatarUrl} label={f.name} alt={f.name} className="h-24 w-24 rounded-2xl object-cover" />
            <div>
              <h1 className="font-display text-4xl">{f.name}</h1>
              <p className="mt-1 text-lg text-ink/80">{f.headline}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <VerifiedBadge freelancer={f} size="lg" />
                {f.humanMade && <HumanMadeTag />}
                <Stars rating={f.rating} count={f.reviewCount} />
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{f.location}</span>
            <span className="inline-flex items-center gap-1.5"><Globe className="h-4 w-4" />{f.languages.join(", ")}</span>
            <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" />Replies {f.responseTime.toLowerCase()}</span>
            <span className="inline-flex items-center gap-1.5"><Package className="h-4 w-4" />{f.completedJobs} jobs completed</span>
          </div>

          <p className="mt-6 max-w-2xl whitespace-pre-line leading-relaxed">{f.bio}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            {[...f.skills, ...f.styleTags].map((s) => (
              <span key={s} className="rounded-full border border-line bg-white px-3 py-1 text-sm">{s}</span>
            ))}
          </div>

          <h2 className="mt-12 font-display text-3xl">Portfolio</h2>
          <div className="mt-5 columns-1 gap-4 sm:columns-2">
            {f.portfolio.map((p) => (
              <figure key={p.title + p.imageUrl} className="mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-line bg-white">
                <SafeImage src={p.imageUrl} label={p.title} alt={p.title} className="w-full object-cover" fallbackClassName="aspect-[4/3]" />
                <figcaption className="flex items-start justify-between gap-3 p-4">
                  <div>
                    <div className="font-medium">{p.title}</div>
                    {p.description && <p className="mt-1 text-sm text-muted">{p.description}</p>}
                  </div>
                  {f.humanMade && (
                    <span title="Authenticity scan passed" className="shrink-0 text-xs font-medium text-human">✓ Scanned</span>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-white p-5">
            <div className="text-sm text-muted">Starting at</div>
            <div className="font-display text-4xl">${f.startingPrice}</div>
            <div className="mt-1 text-sm text-muted">Delivered in {f.deliveryDays} day{f.deliveryDays === 1 ? "" : "s"}</div>
            {underReview ? (
              <div className="mt-5 rounded-xl bg-red-50 p-4 text-center text-sm font-medium text-red-700">
                Hiring is paused while this account is under review.
              </div>
            ) : (
              <>
                <Link href={`/trial/${f.id}`} className="mt-5 block rounded-xl bg-accent py-3 text-center font-semibold text-white hover:bg-accent-dark">
                  Request a ${f.trialPrice} trial
                </Link>
                <button className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-line py-3 font-semibold hover:bg-ink/5">
                  <MessageCircle className="h-4 w-4" /> Contact
                </button>
              </>
            )}
            {!f.available && <p className="mt-3 text-center text-sm text-muted">Currently booked. Messages still welcome.</p>}
          </div>

          <div className="rounded-2xl border border-line bg-white p-5 text-sm">
            <div className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-4 w-4 text-trust" /> Trust check</div>
            <ul className="mt-3 space-y-2 text-muted">
              <li>
                {status.state === "verified"
                  ? `✓ Government ID verified, renews ${status.renewsOn.toLocaleDateString("en-US", { month: "short", year: "numeric" })}`
                  : status.state === "expired"
                    ? "✗ ID verification expired, renewal pending"
                    : "✗ ID not verified yet"}
              </li>
              <li>{f.humanMade ? "✓ Portfolio passed stock & AI-image scan" : "• Portfolio scan pending"}</li>
              {underReview && (
                <li className="font-medium text-red-700">
                  ✗ {f.riskFlags.length} suspicious-activity warning{f.riskFlags.length === 1 ? "" : "s"}, see above
                </li>
              )}
              <li>{f.aiToolUse === "none" ? "✓ No AI tools used in deliverables" : "• Uses AI only as an assistive tool (disclosed)"}</li>
            </ul>
          </div>

          <PayoutPanel />
        </aside>
      </div>
    </div>
  );
}
