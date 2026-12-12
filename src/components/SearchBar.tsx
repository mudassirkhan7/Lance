"use client";

import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SearchBar({ initial = "", large = false }: { initial?: string; large?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
      }}
      className={`flex w-full items-center gap-2 rounded-2xl border border-line bg-white shadow-sm focus-within:border-ink/40 ${large ? "p-2 pl-5" : "p-1.5 pl-4"}`}
    >
      <Sparkles className="h-5 w-5 shrink-0 text-accent" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Describe what you need, in plain English…"
        aria-label="Describe what you need"
        className={`min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted ${large ? "text-lg" : "text-base"}`}
      />
      <button type="submit" className={`shrink-0 rounded-xl bg-accent font-semibold text-white hover:bg-accent-dark ${large ? "px-6 py-3" : "px-4 py-2"}`}>
        Search
      </button>
    </form>
  );
}
