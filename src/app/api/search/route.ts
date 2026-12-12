// POST /api/search  { query: string }
// Turns a plain-English request into filters + ranked freelancers.
import { aiEnabled, askForJson } from "@/lib/ai";
import { freelancers } from "@/lib/freelancers";
import { basicSearch, SearchResultSchema, type SearchResponse } from "@/lib/search";

const SYSTEM = `You are the search engine for Vouch, a freelance marketplace that champions verified, human-made work.
Read the client's request and the list of freelancers, then:
1. Extract filters from the request (category, max budget in USD, deadline in days, location, style words).
2. Return the freelancers that genuinely fit, best first. Leave out poor fits; an empty list is fine.
3. Only use ids that appear in the list. Respect the budget: startingPrice must not exceed it.
4. When fits are close, prefer currently ID-verified freelancers whose work is human-made.
5. Each reason is one friendly sentence to the client naming the concrete thing that fits (a skill, a style, the price, the turnaround).`;

export async function POST(req: Request) {
  const { query } = (await req.json().catch(() => ({}))) as { query?: string };
  const q = (query ?? "").trim().slice(0, 500);
  if (!q) return Response.json({ error: "Type what you're looking for." }, { status: 400 });

  if (freelancers.length === 0) {
    const empty: SearchResponse = {
      ...basicSearch(q, []),
      mode: "basic",
      notice: "No freelancer profiles have been added yet.",
    };
    return Response.json(empty);
  }

  if (aiEnabled()) {
    try {
      const catalog = freelancers.map((f) => ({
        id: f.id,
        name: f.name,
        headline: f.headline,
        category: f.category,
        skills: f.skills,
        styleTags: f.styleTags,
        location: f.location,
        startingPrice: f.startingPrice,
        deliveryDays: f.deliveryDays,
        rating: f.rating,
        idVerified: f.verification.idVerified,
        humanMade: f.humanMade,
        bio: f.bio.slice(0, 300),
      }));
      const result = await askForJson({
        system: SYSTEM,
        prompt: `<freelancers>\n${JSON.stringify(catalog)}\n</freelancers>\n\n<client_request>\n${q}\n</client_request>`,
        schema: SearchResultSchema,
      });
      const known = new Set(freelancers.map((f) => f.id));
      result.matches = result.matches.filter((m) => known.has(m.id));
      return Response.json({ ...result, mode: "ai" } satisfies SearchResponse);
    } catch (err) {
      console.error("[search] AI search failed, using basic search:", err);
      return Response.json({
        ...basicSearch(q, freelancers),
        mode: "basic",
        notice: "AI search is unavailable right now, so these are keyword matches.",
      } satisfies SearchResponse);
    }
  }

  return Response.json({
    ...basicSearch(q, freelancers),
    mode: "basic",
    notice: "AI search is off (no API key set), so these are keyword matches.",
  } satisfies SearchResponse);
}
