
import Navbar from "./components/Navbar";
import IdeaExplorer from "./components/IdeaExplorer";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import Link from "next/link";

export const dynamic = "force-dynamic";

type DisplayedIdea = {
  id: string;
  title: string;
  description: string;
  category: string;
  votes: number | null;
  hasVoted: boolean;
};

type PublicIdeaVoteCount = {
  idea_id: string;
  vote_count: number;
  has_voted: boolean;
};

export default async function Home() {
  const isConfigured = hasSupabaseConfig();
  let displayedIdeas: DisplayedIdea[] = [];
  let hasIdeaLoadError = false;
  let hasVoteCountError = false;

  if (isConfigured) {
    const supabase = await createClient();

    const [
      { data: ideas, error },
      { data: voteCounts, error: votesError },
    ] = await Promise.all([
      supabase
        .from("ideas")
        .select("id, title, description, category")
        .eq("status", "approved")
        .order("created_at", { ascending: false }),
      supabase.rpc("get_public_idea_vote_counts"),
    ]);

    hasIdeaLoadError = Boolean(error);
    hasVoteCountError = Boolean(votesError);

    if (error) {
      console.error("Error loading ideas:", error.message);
    }

    if (votesError) {
      console.error("Error loading votes:", votesError.message);
    }

    const voteCountRows: PublicIdeaVoteCount[] = voteCounts ?? [];
    const voteCountsByIdea = new Map(
      voteCountRows.map((item) => [
        item.idea_id,
        { votes: Number(item.vote_count), hasVoted: item.has_voted },
      ])
    );

    displayedIdeas = (ideas ?? []).map((idea) => {
      const ideaVotes = voteCountsByIdea.get(idea.id);
      return {
        ...idea,
        votes: hasVoteCountError ? null : ideaVotes?.votes ?? 0,
        hasVoted: ideaVotes?.hasVoted ?? false,
      };
    });
  }

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      <section
        id="home"
        className="relative isolate overflow-hidden border-b border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-sky-50 px-6 py-12 text-center sm:py-16 lg:py-20"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full bg-primary/10 blur-3xl lg:right-12"
        />

        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:text-left">
          <div className="mx-auto max-w-4xl lg:mx-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/80 px-4 py-2 text-sm font-semibold text-primary shadow-sm">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Ideas are better when shared
            </span>

            <h1 className="mx-auto mt-7 max-w-3xl text-4xl font-bold tracking-tight text-navy sm:text-5xl lg:mx-0 lg:text-6xl">
              Turn community ideas
              <br className="hidden lg:block" />{" "}
              <span className="bg-gradient-to-r from-primary to-indigo-400 bg-clip-text text-transparent lg:block">
                into meaningful action.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-muted sm:text-lg sm:leading-8 lg:mx-0">
              Discover proposals, share what matters to you, and help great
              ideas move forward together.
            </p>

            <div className="mt-9 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link
                href="#ideas"
                className="inline-flex items-center justify-center rounded-xl bg-primary px-7 py-3.5 font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-primary-hover"
              >
                Explore ideas
                <span aria-hidden="true" className="ml-2">
                  →
                </span>
              </Link>
              <Link
                href="/ideas/new"
                className="inline-flex items-center justify-center rounded-xl border border-border bg-white/80 px-7 py-3.5 font-semibold text-navy transition hover:border-primary/30 hover:bg-white"
              >
                Share an idea
              </Link>
            </div>

            <p className="mt-5 text-sm text-muted">
              Browse approved ideas without an account.
            </p>
          </div>

          <aside className="relative mx-auto hidden w-full max-w-lg lg:block">
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-primary/15 to-sky-200/50 blur-xl"
            />
            <div className="relative rounded-3xl border border-white/80 bg-white/90 p-8 text-left shadow-2xl shadow-navy/10 backdrop-blur">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                The idea journey
              </p>
              <h2 className="mt-4 text-2xl font-bold leading-tight text-navy">
                Small ideas can make a big difference.
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted">
                Make it easier for good ideas to find the people who can move
                them forward.
              </p>

              <ol className="mt-7 space-y-5">
                {[
                  ["01", "Share a proposal", "Describe what could be better."],
                  ["02", "Gather support", "Let the community show interest."],
                  ["03", "Track its progress", "Follow it through the review."],
                ].map(([number, title, description]) => (
                  <li key={number} className="flex items-start gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xs font-bold text-primary">
                      {number}
                    </span>
                    <div>
                      <h3 className="font-semibold text-navy">{title}</h3>
                      <p className="mt-1 text-sm text-muted">{description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </aside>
        </div>
      </section>

      <section
        id="ideas"
        className="scroll-mt-28 bg-background px-6 py-12 sm:py-16 lg:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-10">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
              Community board
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy">
              Ideas worth exploring
            </h2>

            <p className="mt-2 text-muted">
              Search proposals and find the ones that inspire you.
            </p>
          </div>

          {!isConfigured ? (
            <p className="text-muted" role="status">
              Ideas are temporarily unavailable. Configure{" "}
              <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> in{" "}
              <code>.env.local</code>, then restart the development server.
            </p>
          ) : hasIdeaLoadError ? (
            <p className="text-danger">
              We couldn&apos;t load ideas. Check your Supabase connection and
              public ideas permissions.
            </p>
          ) : displayedIdeas.length === 0 ? (
            <p className="text-muted">
              No approved ideas yet. Be the first to share one!
            </p>
          ) : (
            <IdeaExplorer
              ideas={displayedIdeas}
              voteCountsUnavailable={hasVoteCountError}
            />
          )}
        </div>
      </section>
    </main>
  );
}
