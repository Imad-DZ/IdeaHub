"use client";

import { useState } from "react";
import IdeaCard from "./IdeaCard";

type Idea = {
  id: string;
  title: string;
  description: string;
  category: string;
  votes: number | null;
  hasVoted: boolean;
};

export default function IdeaExplorer({
  ideas,
  voteCountsUnavailable = false,
}: {
  ideas: Idea[];
  voteCountsUnavailable?: boolean;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const categories = [...new Set(ideas.map((idea) => idea.category))].sort(
    (first, second) => first.localeCompare(second)
  );
  const filteredIdeas = ideas.filter((idea) => {
    const matchesCategory = !category || idea.category === category;
    const searchableText =
      `${idea.title} ${idea.description} ${idea.category}`.toLocaleLowerCase();

    return matchesCategory && searchableText.includes(normalizedSearch);
  });

  return (
    <>
      {voteCountsUnavailable && (
        <p
          className="mb-5 rounded-xl border border-warning/20 bg-warning/5 p-4 text-sm text-foreground"
          role="status"
        >
          Ideas are available, but vote totals could not be loaded.
        </p>
      )}

      <div className="mb-8 grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
        <div>
          <label
            htmlFor="idea-search"
            className="mb-2 block text-sm font-semibold text-foreground"
          >
            Search ideas
          </label>
          <input
            id="idea-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search titles, descriptions, or categories"
            className="w-full rounded-lg border border-border bg-card p-3 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label
            htmlFor="idea-category-filter"
            className="mb-2 block text-sm font-semibold text-foreground"
          >
            Category
          </label>
          <select
            id="idea-category-filter"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full rounded-lg border border-border bg-card p-3 text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="">All categories</option>
            {categories.map((ideaCategory) => (
              <option key={ideaCategory} value={ideaCategory}>
                {ideaCategory}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredIdeas.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-muted" role="status">
            No ideas match your search.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("");
            }}
            className="mt-3 text-sm font-semibold text-primary hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted" aria-live="polite">
            {filteredIdeas.length}{" "}
            {filteredIdeas.length === 1 ? "idea" : "ideas"}
          </p>
          <div className="grid gap-6 md:grid-cols-3">
            {filteredIdeas.map((idea) => (
              <IdeaCard key={idea.id} idea={idea} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
