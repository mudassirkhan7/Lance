import { BadgeCheck, Hand, Layers, Zap } from "lucide-react";
import Link from "next/link";
import { FreelancerCard } from "@/components/FreelancerCard";
import { NoProfilesYet } from "@/components/NoProfilesYet";
import { SearchBar } from "@/components/SearchBar";
import { freelancers, sortedByTrust } from "@/lib/freelancers";

const EXAMPLES = [
  "Moody photos for my coffee shop's Instagram, under $300",
  "A videographer for a 60-second product launch video next week",
  "Hand-drawn logo for a small bakery",
];

const PILLARS = [
  { icon: BadgeCheck, color: "text-trust", title: "Verified humans only", body: "Every badge is backed by a government ID check, renewed every 6 months. No bots, no fake accounts." },
  { icon: Hand, color: "text-human", title: "Human-made work", body: "Portfolios are scanned for stock images and AI-generated work. Fully-AI sellers aren't allowed." },
  { icon: Layers, color: "text-accent", title: "Try before you hire", body: "Pay a small fee for a trial task. Our AI writes a similar brief, so your real project stays yours." },
  { icon: Zap, color: "text-ink", title: "Paid in 24 hours", body: "Freelancers get their money the next day, not in 14. Happier talent, better work." },
];

export default function Home() {
  const featured = sortedByTrust(freelancers).slice(0, 6);
  return (
    <>
      <section className="mx-auto max-w-4xl px-5 pb-16 pt-20 text-center">
        <p className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 text-sm text-muted">
          <BadgeCheck className="h-4 w-4 text-trust" fill="currentColor" stroke="white" /> Every freelancer is a verified human
        </p>
        <h1 className="font-display text-5xl leading-[1.05] sm:text-7xl">
          Hire real creatives.
          <br />
          <span className="italic text-accent">Not bots.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
          Lance is the freelance marketplace built on trust: ID-verified talent, human-made work, and payouts in 24 hours.
        </p>
        <div className="mx-auto mt-10 max-w-2xl">
          <SearchBar large />
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {EXAMPLES.map((ex) => (
              <Link key={ex} href={`/search?q=${encodeURIComponent(ex)}`} className="rounded-full border border-line bg-white px-3 py-1.5 text-sm text-muted hover:border-ink/30 hover:text-ink">
                {ex}
              </Link>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted">
            Rather browse?{" "}
            <Link href="/discover" className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4">
              Swipe through freelancers →
            </Link>
          </p>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, color, title, body }) => (
            <div key={title}>
              <Icon className={`h-7 w-7 ${color}`} />
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-display text-4xl">Featured talent</h2>
          {featured.length > 0 && (
            <Link href="/search" className="text-sm font-semibold hover:underline">
              See all →
            </Link>
          )}
        </div>
        {featured.length === 0 ? (
          <NoProfilesYet />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((f) => (
              <FreelancerCard key={f.id} freelancer={f} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
