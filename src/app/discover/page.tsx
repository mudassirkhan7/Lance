import { NoProfilesYet } from "@/components/NoProfilesYet";
import { freelancers, sortedByTrust } from "@/lib/freelancers";
import { SwipeDeck } from "./SwipeDeck";

export default function DiscoverPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="text-center">
        <h1 className="font-display text-5xl">Discover</h1>
        <p className="mt-2 text-muted">Swipe right to reach out, left to skip. Tap a card to see their full profile.</p>
      </div>
      <div className="mt-8">{freelancers.length === 0 ? <NoProfilesYet /> : <SwipeDeck freelancers={sortedByTrust(freelancers)} />}</div>
    </div>
  );
}
