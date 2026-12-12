// Shared search types + the offline (no-AI) keyword search fallback.
import { z } from "zod";
import { CATEGORIES, type Freelancer, sortedByTrust, trustScore } from "./freelancers";

/** What Claude must return for a search. */
export const SearchResultSchema = z.object({
  summary: z.string().describe("One short sentence restating what the client is looking for."),
  filters: z.object({
    category: z.enum(CATEGORIES).nullable(),
    maxBudget: z.number().nullable().describe("Maximum budget in USD, or null if not mentioned."),
    deadlineDays: z.number().nullable().describe("Days until the work is needed, or null."),
    location: z.string().nullable(),
    styleKeywords: z.array(z.string()).describe("Style / mood words, e.g. moody, minimal, cinematic."),
  }),
  matches: z.array(
    z.object({
      id: z.string(),
      score: z.number().describe("0-100 match quality"),
      reason: z.string().describe("One sentence, written to the client, on why this freelancer fits."),
    }),
  ),
});

export type SearchResult = z.infer<typeof SearchResultSchema>;

export type SearchResponse = SearchResult & { mode: "ai" | "basic"; notice?: string };

const STOP_WORDS = new Set(
  "a an the and or for to of in on with my our i we me need want looking someone somebody who can that this is are be at by under below less than within by next week month".split(
    " ",
  ),
);

function parseBudget(q: string): number | null {
  const m = q.match(/(?:under|below|less than|max|budget|up to)?\s*\$\s?(\d[\d,]*)/i);
  return m ? Number(m[1].replace(/,/g, "")) : null;
}

/** Simple keyword matching used when no API key is set or the AI call fails. */
export function basicSearch(query: string, list: Freelancer[]): SearchResult {
  const q = query.toLowerCase();
  const maxBudget = parseBudget(q);
  const words = q
    .replace(/\$\s?\d[\d,]*/g, " ")
    .split(/[^a-z0-9&+-]+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

  const category =
    CATEGORIES.find((c) => q.includes(c.toLowerCase().split(" ")[0].replace(/y$/, ""))) ?? null;

  const scored = list
    .filter((f) => maxBudget === null || f.startingPrice <= maxBudget)
    .map((f) => {
      const haystack = [f.name, f.headline, f.category, f.bio, f.location, ...f.skills, ...f.styleTags]
        .join(" ")
        .toLowerCase();
      const hits = words.filter((w) => haystack.includes(w.replace(/s$/, "")));
      return { f, hits, score: hits.length * 20 + trustScore(f) / 10 };
    })
    .filter((x) => words.length === 0 || x.hits.length > 0)
    .sort((a, b) => b.score - a.score);

  return {
    summary: query,
    filters: { category, maxBudget, deadlineDays: null, location: null, styleKeywords: [] },
    matches: scored.slice(0, 12).map(({ f, hits }) => ({
      id: f.id,
      score: Math.min(100, 40 + hits.length * 15),
      reason: hits.length ? `Matches: ${[...new Set(hits)].join(", ")}.` : "Top-rated verified freelancer.",
    })),
  };
}

export function defaultResults(list: Freelancer[]): SearchResult {
  return {
    summary: "Top verified, human-made talent",
    filters: { category: null, maxBudget: null, deadlineDays: null, location: null, styleKeywords: [] },
    matches: sortedByTrust(list).map((f) => ({ id: f.id, score: 0, reason: "" })),
  };
}
