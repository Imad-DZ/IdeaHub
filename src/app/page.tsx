
import Navbar from "./components/Navbar";
import IdeaCard from "./components/IdeaCard";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: ideas, error } = await supabase
    .from("ideas")
    .select("id, title, description, category")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  const { data: allVotes, error: votesError } = await supabase
    .from("votes")
    .select("idea_id, user_id");

  if (error) {
    console.error("Error loading ideas:", error.message);
  }

  if (votesError) {
    console.error("Error loading votes:", votesError.message);
  }

  const displayedIdeas = (ideas ?? []).map((idea) => {
    const ideaVotes = (allVotes ?? []).filter(
      (vote) => vote.idea_id === idea.id
    );

    return {
      ...idea,
      votes: ideaVotes.length,
      hasVoted: user
        ? ideaVotes.some((vote) => vote.user_id === user.id)
        : false,
    };
  });

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      <section id="home" className="px-6 py-24 text-center sm:py-32">
        <span className="rounded-full border border-primary/15 bg-white px-4 py-2 text-sm font-semibold text-primary shadow-sm">
          Your ideas matter
        </span>

        <h1 className="mx-auto mt-8 max-w-3xl text-5xl font-bold tracking-tight text-navy md:text-6xl">
          Turn your ideas into
          <span className="text-primary"> reality.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-muted">
          Discover ideas, share your vision, and collaborate
          with a community that wants to make a difference.
        </p>

        <a
          href="#ideas"
          className="mt-9 inline-block rounded-xl bg-primary px-8 py-4 font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-primary-hover"
        >
          Explore Ideas →
        </a>
      </section>

      <section id="ideas" className="bg-background px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10">
            <h2 className="text-3xl font-bold tracking-tight text-navy">
              Discover Ideas
            </h2>

            <p className="mt-2 text-muted">
              Explore what the community is creating.
            </p>
          </div>

          {error || votesError ? (
            <p className="text-danger">
              We couldn&apos;t load ideas or votes. Please try again.
            </p>
          ) : displayedIdeas.length === 0 ? (
            <p className="text-muted">
              No approved ideas yet. Be the first to share one!
            </p>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {displayedIdeas.map((idea) => (
                <IdeaCard key={idea.id} idea={idea} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
