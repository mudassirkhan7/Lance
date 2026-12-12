import { freelancers } from "@/lib/freelancers";
import { SearchResults } from "./SearchResults";

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  // key={query} resets the results component whenever a new search is made.
  return <SearchResults key={query} query={query} freelancers={freelancers} />;
}
