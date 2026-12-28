
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import IdeaReviewActions from "./IdeaReviewActions";

export default async function AdminPage() {
  if (!hasSupabaseConfig()) {
    return (
      <main className="min-h-screen bg-background p-8">
        <p className="mx-auto max-w-5xl text-danger" role="alert">
          Supabase is not configured. Add the project URL and publishable key
          to <code>.env.local</code>, then restart the server.
        </p>
      </main>
    );
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const {
    data: profile,
    error: profileError,
  } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== "admin") {
    redirect("/");
  }

  const {
    data: ideas,
    error: ideasError,
  } = await supabase
    .from("ideas")
    .select("id, title, description, category, created_at")
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-2 text-3xl font-bold text-foreground">
          Admin Dashboard
        </h1>

        <p className="mb-8 text-muted">
          Review and manage community ideas.
        </p>

        <h2 className="mb-4 text-xl font-semibold">
          Pending Ideas ({ideas?.length ?? 0})
        </h2>

        {ideasError && (
          <p className="rounded-lg bg-red-50 p-4 text-red-600">
            Error loading ideas: {ideasError.message}
          </p>
        )}

        {!ideasError && ideas?.length === 0 && (
          <p className="rounded-lg border border-border bg-card p-6">
            No ideas waiting for review.
          </p>
        )}

        <div className="space-y-4">
          {ideas?.map((idea) => (
            <article
              key={idea.id}
              className="rounded-xl border border-border bg-card p-6"
            >
              <h3 className="text-lg font-bold text-foreground">
                {idea.title}
              </h3>

              <p className="mt-2 text-muted">
                {idea.description}
              </p>

              <p className="mt-3 text-sm text-primary">
                Category: {idea.category}
              </p>

              <p className="mt-2 text-xs text-muted">
                Submitted:{" "}
                {new Date(idea.created_at).toLocaleDateString()}
              </p>

              <IdeaReviewActions ideaId={idea.id} />
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
