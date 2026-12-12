"use client";

import { Calendar, DollarSign, MapPin, Sparkles, Tag, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { FreelancerCard } from "@/components/FreelancerCard";
import { NoProfilesYet } from "@/components/NoProfilesYet";
import { SearchBar } from "@/components/SearchBar";
import type { Freelancer } from "@/lib/freelancers";
import { defaultResults, type SearchResponse } from "@/lib/search";

type Chip = { key: string; icon: typeof Tag; label: string };

export function SearchResults({ query, freelancers }: { query: string; freelancers: Freelancer[] }) {
  const [data, setData] = useState<SearchResponse | null>(query ? null : { ...defaultResults(freelancers), mode: "basic" });
  const [error, setError] = useState<string | null>(null);
  const [removed, setRemoved] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!query) return;
    let cancelled = false;
    fetch("/api/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query }) })
      .then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error ?? "Search failed");
        if (!cancelled) setData(json);
      })
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [query]);

  const byId = useMemo(() => new Map(freelancers.map((f) => [f.id, f])), [freelancers]);

  const chips: Chip[] = [];
  if (data && query) {
    const fl = data.filters;
    if (fl.category) chips.push({ key: "category", icon: Tag, label: fl.category });
    if (fl.maxBudget !== null) chips.push({ key: "budget", icon: DollarSign, label: `Under $${fl.maxBudget}` });
    if (fl.deadlineDays !== null) chips.push({ key: "deadline", icon: Calendar, label: `Within ${fl.deadlineDays} days` });
    if (fl.location) chips.push({ key: "location", icon: MapPin, label: fl.location });
    fl.styleKeywords.forEach((s) => chips.push({ key: `style:${s}`, icon: Sparkles, label: s }));
  }

  // Removing a chip relaxes that filter on the client side.
  const results = (data?.matches ?? [])
    .map((m) => ({ ...m, f: byId.get(m.id) }))
    .filter((m): m is typeof m & { f: Freelancer } => Boolean(m.f));
  const relaxed = removed.size === 0 ? results : relaxFilters(results, data, removed, freelancers);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <SearchBar initial={query} />

      {query && (
        <div className="mt-6 rounded-2xl border border-line bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4 text-accent" />
            {data ? (data.mode === "ai" ? "Here's what we understood" : "Keyword search") : "Reading your request…"}
          </div>
          {data ? (
            <>
              <p className="mt-2 text-lg">{data.summary}</p>
              {chips.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {chips
                    .filter((c) => !removed.has(c.key))
                    .map(({ key, icon: Icon, label }) => (
                      <button
                        key={key}
                        onClick={() => setRemoved(new Set(removed).add(key))}
                        className="group inline-flex items-center gap-1.5 rounded-full bg-ink/5 px-3 py-1.5 text-sm hover:bg-ink/10"
                        title="Remove this filter"
                      >
                        <Icon className="h-3.5 w-3.5 text-muted" />
                        {label}
                        <X className="h-3.5 w-3.5 text-muted group-hover:text-ink" />
                      </button>
                    ))}
                </div>
              )}
              {data.notice && <p className="mt-3 text-sm text-muted">{data.notice}</p>}
            </>
          ) : (
            !error && <div className="mt-3 h-6 w-2/3 animate-pulse rounded bg-line" />
          )}
          {error && <p className="mt-2 text-sm text-accent-dark">{error}</p>}
        </div>
      )}

      <div className="mt-8">
        {freelancers.length === 0 ? (
          <NoProfilesYet />
        ) : !data && !error ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-line/60" />
            ))}
          </div>
        ) : relaxed.length === 0 ? (
          <p className="py-16 text-center text-muted">No matches yet. Try removing a filter or describing it differently.</p>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted">
              {relaxed.length} {relaxed.length === 1 ? "freelancer" : "freelancers"}
              {query ? " matched" : ", verified humans first"}
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relaxed.map(({ f, reason }) => (
                <FreelancerCard key={f.id} freelancer={f} reason={reason || undefined} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** When the user removes the budget/category chip, widen results with the freelancers that filter had excluded. */
function relaxFilters(
  results: { id: string; reason: string; f: Freelancer }[],
  data: SearchResponse | null,
  removed: Set<string>,
  all: Freelancer[],
) {
  if (!data) return results;
  const fl = data.filters;
  const seen = new Set(results.map((r) => r.id));
  const extra = all
    .filter((f) => !seen.has(f.id))
    .filter((f) => (removed.has("category") || !fl.category ? true : f.category === fl.category))
    .filter((f) => (removed.has("budget") || fl.maxBudget === null ? true : f.startingPrice <= fl.maxBudget))
    .filter(() => removed.has("category") || removed.has("budget"))
    .map((f) => ({ id: f.id, reason: "", f }));
  return [...results, ...extra];
}
