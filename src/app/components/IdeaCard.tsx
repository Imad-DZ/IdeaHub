
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Idea = {
  id: string;
  title: string;
  description: string;
  category: string;
  votes: number | null;
  hasVoted: boolean;
};

export default function IdeaCard({ idea }: { idea: Idea }) {
  const router = useRouter();

  const [votes, setVotes] = useState(idea.votes);
  const [hasVoted, setHasVoted] = useState(idea.hasVoted);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleVote() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError && authError.name !== "AuthSessionMissingError") {
        throw authError;
      }

      if (!user) {
        router.push("/login");
        return;
      }

      if (hasVoted) {
        const { data: deletedVotes, error: deleteError } = await supabase
          .from("votes")
          .delete()
          .eq("idea_id", idea.id)
          .eq("user_id", user.id)
          .select("idea_id");

        if (deleteError) throw deleteError;
        if (!deletedVotes?.length) {
          throw new Error("Your vote could not be found. Refresh and try again.");
        }

        setVotes((current) =>
          current === null ? null : Math.max(0, current - 1)
        );
        setHasVoted(false);
      } else {
        const { error: insertError } = await supabase
          .from("votes")
          .insert({
            idea_id: idea.id,
            user_id: user.id,
          });

        if (insertError) throw insertError;

        setVotes((current) => (current === null ? null : current + 1));
        setHasVoted(true);
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not update your vote."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-navy/5">
      <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
        {idea.category}
      </span>

      <h3 className="mt-5 line-clamp-2 text-xl font-bold text-navy">
        {idea.title}
      </h3>

      <Link
        href={`/ideas/${idea.id}`}
        className="mt-2 inline-block text-sm font-semibold text-primary hover:underline"
      >
        View details →
      </Link>

      <p className="mt-3 line-clamp-4 text-sm leading-6 text-muted">
        {idea.description}
      </p>

      <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
        <span className="text-sm text-muted">
          {votes === null
            ? "Vote total unavailable"
            : `▲ ${votes} ${votes === 1 ? "vote" : "votes"}`}
        </span>

        <button
          onClick={handleVote}
          disabled={loading || votes === null}
          className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 ${
            hasVoted
              ? "bg-navy hover:bg-slate-800"
              : "bg-primary hover:bg-primary-hover"
          }`}
        >
          {loading
            ? "Please wait..."
            : votes === null
              ? "Voting unavailable"
            : hasVoted
              ? "Remove Vote"
              : "Upvote"}
        </button>
      </div>

      {error && (
        <p className="mt-3 text-sm text-red-600">{error}</p>
      )}
    </article>
  );
}
