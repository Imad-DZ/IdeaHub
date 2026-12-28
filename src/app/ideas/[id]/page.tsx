
import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import Comments from "@/app/components/Comments";
import Navbar from "@/app/components/Navbar";
import { hasSupabaseConfig } from "@/lib/supabase/config";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function IdeaDetailsPage({ params }: Props) {
  const { id } = await params;

  if (!hasSupabaseConfig()) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        <p className="mx-auto max-w-3xl px-6 py-12 text-danger" role="alert">
          Supabase is not configured. Add the project URL and publishable key
          to <code>.env.local</code>, then restart the server.
        </p>
      </main>
    );
  }

  const supabase = await createClient();

  // 1. Load the approved idea.
  const { data: idea, error: ideaError } = await supabase
    .from("ideas")
    .select("id, title, description, category, status, created_at")
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();

  if (ideaError) {
    console.error("Idea loading error:", ideaError.message);
    throw new Error("Could not load this idea.");
  }

  if (!idea) {
    notFound();
  }

  // 2. Load comments belonging to this idea.
  const { data: commentRows, error: commentsError } = await supabase
    .from("comments")
    .select("id, user_id, content, created_at")
    .eq("idea_id", id)
    .order("created_at", { ascending: true });

  let commentsUnavailable = Boolean(commentsError);
  if (commentsError) {
    console.error("Comments loading error:", commentsError.message);
  }
  // 3. Collect the IDs of comment authors.
  const userIds = [
    ...new Set((commentRows ?? []).map((comment) => comment.user_id)),
  ];

  // 4. Load only their public usernames.
  let profileRows: { id: string; username: string }[] = [];

  if (userIds.length > 0) {
    const { data, error: profilesError } = await supabase
      .from("public_profiles")
      .select("id, username")
      .in("id", userIds);

    if (profilesError) {
      console.error("Username loading error:", profilesError.message);
      commentsUnavailable = true;
      profileRows = [];
    } else {
      profileRows = data ?? [];
    }
  }

  // 5. Match each comment with its author's username.
  const profilesById = new Map(
    profileRows.map((profile) => [profile.id, profile.username])
  );

  const comments = (commentRows ?? []).map((comment) => ({
    ...comment,
    profiles: {
      username: profilesById.get(comment.user_id) ?? "Member",
    },
  }));

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-3xl px-6 py-12">
        <Link
          href="/#ideas"
          className="text-sm font-semibold text-primary hover:underline"
        >
          ← Back to ideas
        </Link>

        <article className="mt-8 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            {idea.category}
          </span>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            {idea.title}
          </h1>

          <p className="mt-5 whitespace-pre-wrap leading-7 text-muted">
            {idea.description}
          </p>

          <div className="mt-8 border-t border-border pt-4 text-sm text-muted">
            Published: {new Date(idea.created_at).toLocaleDateString()}
          </div>
        </article>

        <Comments
          ideaId={idea.id}
          initialComments={comments}
          commentsUnavailable={commentsUnavailable}
        />
      </div>
    </main>
  );
}
