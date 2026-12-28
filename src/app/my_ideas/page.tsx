import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";

export default async function MyIdeasPage() {
  if (!hasSupabaseConfig()) {
    return (
      <main className="min-h-screen bg-background px-6 py-12">
        <p className="mx-auto max-w-4xl text-danger" role="alert">
          Supabase is not configured. Add the project URL and publishable key
          to <code>.env.local</code>, then restart the server.
        </p>
      </main>
    );
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: ideas, error } = await supabase
    .from("ideas")
    .select(
      "id, title, description, category, status, rejection_reason, created_at"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main className="min-h-screen bg-background px-6 py-12">
        <p className="text-red-500">Could not load your ideas: {error.message}</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-6 py-12">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="text-sm text-primary hover:underline">
          ← Back to home
        </Link>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Ideas</h1>
            <p className="mt-2 text-muted">
              Track the status of your submitted ideas.
            </p>
          </div>

          <Link
            href="/ideas/new"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            + New Idea
          </Link>
        </div>

        <div className="mt-8 space-y-4">
          {ideas && ideas.length > 0 ? (
            ideas.map((idea) => (
              <article
                key={idea.id}
                className="rounded-xl border border-border bg-card p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-sm text-muted">{idea.category}</span>

                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold capitalize text-foreground">
                    {idea.status}
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-semibold text-foreground">
                  {idea.title}
                </h2>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">
                  {idea.description}
                </p>

                {idea.status === "rejected" && idea.rejection_reason && (
                  <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/5 p-4">
                    <p className="text-sm font-semibold text-red-500">
                      Reason for rejection
                    </p>
                    <p className="mt-1 text-sm text-foreground">
                      {idea.rejection_reason}
                    </p>
                  </div>
                )}

                <p className="mt-4 text-xs text-muted">
                  Submitted:{" "}
                  {new Date(idea.created_at).toLocaleDateString()}
                </p>
              </article>
            ))
          ) : (
            <div className="rounded-xl border border-border bg-card p-10 text-center">
              <h2 className="text-lg font-semibold text-foreground">
                No ideas yet
              </h2>
              <p className="mt-2 text-sm text-muted">
                Your submitted ideas will appear here.
              </p>
              <Link
                href="/ideas/new"
                className="mt-5 inline-block text-sm font-semibold text-primary hover:underline"
              >
                Submit your first idea →
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}